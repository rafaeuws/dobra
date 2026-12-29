"""Exercises real HTTP flows on a temporary SQLite instance without hotel credentials."""
from playwright.sync_api import sync_playwright, expect
import sqlite3, json, os, secrets, subprocess, tempfile, time, urllib.request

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
            expect(p.get_by_role('heading',name='Crie sua senha')).to_be_visible()
            p.fill('[name=current]',password)
            p.fill('[name=password]','031234')
            p.fill('[name=repeat]','031234')
            p.get_by_text('Salvar e entrar novamente',exact=True).click()
            p.fill('[name=id]', user)
            p.fill('[name=password]', '031234')
            p.get_by_text('Entrar',exact=True).click()
            expect(p.locator('header, .maidTop')).to_be_visible()
            return p
        admin = login('admin')
        admin.locator('.shortcut').filter(has_text='Em atraso').click()
        expect(admin.locator('#view h1')).to_have_text('Em atraso')
        expect(admin.locator('nav .on')).to_contain_text('Em atraso')
        expect(admin.locator('#results')).to_contain_text('Nenhum pedido em atraso')
        admin.reload()
        expect(admin.locator('#view h1')).to_have_text('Em atraso')
        admin.get_by_text('Funcionários',exact=True).click()
        for user,role in [('maria','rec'),('ana','cam'),('vera','sg')]:
            admin.get_by_role('button',name='Cadastrar funcionário').click()
            form = admin.locator('dialog')
            form.locator('[name=name]').fill(user.title()+' Silva')
            form.locator('[name=id]').fill(user)
            form.locator('[name=role]').select_option(role)
            form.locator('[name=password]').fill(password)
            form.get_by_role('button',name='Salvar funcionário').click()
            expect(admin.get_by_text(user.title()+' Silva',exact=True)).to_be_visible()
        admin.screenshot(path='equipe.png')
        guest=page(375)
        guest.goto(base+'/hospede')
        expect(guest.locator('[name=name]')).to_have_count(0)
        guest.screenshot(path='boas-vindas.png')
        for service in ['Manutenção','Room Service']:
            guest.get_by_text(service,exact=True).click()
            expect(guest.locator('h1')).to_have_text(service)
            expect(guest.locator('form')).to_have_count(0)
            guest.get_by_text('Voltar ao início',exact=True).click()
        guest.get_by_text('Governança',exact=True).click()
        guest.get_by_text('Fazer solicitação').click()
        guest.fill('[name=name]','Teste Mobile')
        guest.fill('[name=room]','888')
        guest.select_option('[name=q0]','2')
        guest.get_by_text('Enviar solicitação').click()
        expect(guest.locator('#tracking')).to_contain_text('Pedido recebido')
        guest.get_by_text('Voltar ao início',exact=False).click()
        guest.reload()
        guest.get_by_text('Acompanhar meu pedido').click()
        expect(guest.locator('#tracking')).to_contain_text('Pedido recebido')
        # Age only this temporary ticket to test a missed target without waiting 15 minutes.
        with sqlite3.connect(os.path.join(directory,'local.db')) as db:
            row=db.execute('SELECT id, doc FROM tickets').fetchone()
            doc=json.loads(row[1])
            doc['created']-=20*60000
            db.execute('UPDATE tickets SET doc=? WHERE id=?',(json.dumps(doc),row[0]))
            db.execute('UPDATE changes SET v=v+1')
        front=login('maria')
        front.locator('nav button').filter(has_text='Em atraso').click()
        expect(front.locator('#view h1')).to_have_text('Em atraso')
        expect(front.locator('#results .over')).to_have_count(1)
        front.locator('[aria-label="Buscar"]').fill('999')
        expect(front.locator('#results .over')).to_have_count(0)
        front.get_by_text('Limpar filtros').click()
        front.screenshot(path='atrasos.png')
        front.locator('.row').filter(has_text='888').click()
        front.check('#verified')
        front.get_by_text('Validar e encaminhar').click()
        expect(front.locator('dialog')).not_to_be_visible()
        worker=login('ana')
        worker.set_viewport_size({'width':375,'height':812})
        expect(worker.get_by_role('heading',name='Meus avisos')).to_be_visible()
        expect(worker.locator('aside')).to_have_count(0)
        assert worker.evaluate('document.documentElement.scrollWidth')<=375
        expect(worker.locator('.guestLabel')).to_have_text('Teste')
        worker.screenshot(path='camareira.png',full_page=True)
        worker.get_by_role('button',name='Aceitar pedido do apartamento 888').click()
        expect(worker.locator('article.own')).to_contain_text('888')
        expect(worker.locator('button.accept')).to_have_count(0)
        expect(worker.locator('.guestLabel')).to_have_text('Teste Mobile')
        supervisor=login('vera')
        supervisor.locator('.row').filter(has_text='888').click()
        supervisor.get_by_text('Atualizar previsão').click()
        expect(supervisor.locator('dialog')).not_to_be_visible()
        expect(front.locator('#results .over')).to_have_count(1)
        expect(guest.locator('#tracking')).to_contain_text('Ana',timeout=15000)
        expect(guest.locator('#tracking')).to_contain_text('Previsão de entrega',timeout=15000)
        assert guest.evaluate('document.documentElement.scrollWidth')<=375
        guest.screenshot(path='acompanhamento.png',full_page=True)
        expect(worker.locator('article.own')).not_to_contain_text('Prazo vencido',timeout=15000)
        worker.get_by_text('Finalizar entrega',exact=True).click()
        worker.get_by_text('Sim, finalizar',exact=True).click()
        expect(worker.locator('article.own')).to_have_count(0,timeout=15000)
        expect(guest.locator('#tracking')).to_contain_text('Entrega finalizada',timeout=15000)
        expect(front.locator('#results .over')).to_have_count(0,timeout=15000)
        expect(front.locator('#view h1')).to_have_text('Em atraso')
        assert not errors, errors
        browser.close()
    finally:
        server.terminate()
        server.wait(timeout=10)
