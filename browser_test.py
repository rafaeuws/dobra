"""Exercises real HTTP flows on a temporary SQLite instance without hotel credentials."""
from playwright.sync_api import sync_playwright, expect
import os, secrets, subprocess, tempfile, time, urllib.request

base = 'http://127.0.0.1:38499'
password = secrets.token_hex(16)
with tempfile.TemporaryDirectory() as directory, sync_playwright() as pw:
    env = dict(os.environ, NODE_ENV='test', DATABASE_URL='', DATA_DIR=directory,
               HOST='127.0.0.1', PORT='38499', ADMIN_INITIAL_PASSWORD=password)
    server = subprocess.Popen(['node', 'server.js'], env=env)
    try:
        for attempt in range(60):
            try:
                urllib.request.urlopen(base + '/healthz', timeout=1).close()
                break
            except OSError:
                time.sleep(.1)
        browser = pw.chromium.launch()
        errors = []
        def page(width):
            p = browser.new_page(viewport={'width': width, 'height': 880})
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.set_default_timeout(14000)
            return p
        def login(user):
            p = page(1360)
            p.goto(base)
            p.fill('[name=id]', user)
            p.fill('[name=password]', password)
            p.get_by_text('Entrar',exact=True).click()
            expect(p.locator('header')).to_be_visible()
            return p
        admin = login('admin')
        admin.get_by_text('Funcionários',exact=True).click()
        for user,role in [('maria','rec'),('ana','cam')]:
            admin.get_by_text('Cadastrar funcionário').click()
            form = admin.locator('dialog')
            form.locator('[name=name]').fill(user.title()+' Silva')
            form.locator('[name=id]').fill(user)
            form.locator('[name=role]').select_option(role)
            form.locator('[name=password]').fill(password)
            form.get_by_text('Salvar funcionário').click()
            expect(admin.get_by_text(user.title()+' Silva',exact=True)).to_be_visible()
        admin.screenshot(path='equipe.png')
        guest=page(375)
        guest.goto(base+'/hospede')
        expect(guest.locator('[name=name]')).to_have_count(0)
        guest.screenshot(path='boas-vindas.png')
        guest.get_by_text('Fazer solicitação').click()
        guest.fill('[name=name]','Teste')
        guest.fill('[name=room]','888')
        guest.select_option('[name=q0]','2')
        guest.get_by_text('Enviar solicitação').click()
        expect(guest.locator('#tracking')).to_contain_text('Pedido recebido')
        front=login('maria')
        front.locator('.row').filter(has_text='888').click()
        front.check('#verified')
        front.get_by_text('Validar e encaminhar').click()
        expect(front.locator('dialog')).not_to_be_visible()
        worker=login('ana')
        worker.set_viewport_size({'width':375,'height':812})
        worker.locator('.row').filter(has_text='888').click()
        worker.get_by_text('Aceitar chamado').click()
        expect(guest.locator('#tracking')).to_contain_text('Ana',timeout=15000)
        expect(guest.locator('#tracking')).to_contain_text('Previsão de entrega')
        assert guest.evaluate('document.documentElement.scrollWidth')<=375
        guest.screenshot(path='acompanhamento.png',full_page=True)
        worker.locator('.row').filter(has_text='888').click()
        worker.get_by_text('Finalizar entrega').click()
        expect(guest.locator('#tracking')).to_contain_text('Entrega finalizada',timeout=15000)
        assert not errors, errors
        browser.close()
    finally:
        server.terminate()
        server.wait(timeout=10)
