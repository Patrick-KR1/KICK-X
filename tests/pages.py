"""Run after npm run preview:pages. Only permit local GET requests."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

base = 'http://127.0.0.1:4174/'


def check(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 900}, service_workers='block')
    page.set_default_timeout(7000)
    errors, catalogs = [], []
    page.on('pageerror', lambda err: errors.append(type(err).__name__))

    def intercept(route):
        request = route.request
        if request.method != 'GET' or not request.url.startswith(base) or '/api/' in request.url:
            errors.append('Unexpected request')
            return route.abort()
        route.continue_()

    page.route('**/*', intercept)
    page.on('response', lambda res: catalogs.append(res) if '/assets/season-' in res.url else None)
    response = page.goto(base)
    assert response.status == 200
    assert "connect-src 'self';" in response.headers['content-security-policy']
    assert 'no-cache' in response.headers['cache-control']
    page.wait_for_selector('.person')
    page.evaluate('document.fonts.ready')
    assert len(catalogs) == 1 and 'immutable' in catalogs[0].headers['cache-control']
    assert len(catalogs[0].json()) == 2658
    assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
    expect(page.get_by_role('heading', level=1)).to_have_text('선수 시장')
    page.get_by_role('button', name='다음 페이지').click()
    page.get_by_role('button', name='이전 페이지').click()
    page.get_by_role('searchbox').fill('김민재')
    page.get_by_label('리그 선택').select_option('1')
    expect(page.locator('.person')).to_have_count(0)
    page.get_by_label('리그 선택').select_option('5')
    expect(page.locator('.person')).to_have_count(1)
    page.get_by_role('button', name='상세', exact=True).click()
    expect(page).to_have_url(base+'players/2458')
    expect(page.locator('dialog')).to_contain_text('138,518 P')
    page.go_back()
    expect(page.locator('dialog')).to_have_count(0)
    page.go_forward()
    expect(page.locator('dialog')).to_be_visible()
    assert page.reload().status == 200
    expect(page.locator('.match')).to_have_count(5)
    page.get_by_role('button', name='관심 선수에 추가').click()
    page.keyboard.press('Escape')
    page.reload()
    page.locator('.market-header button').click()
    expect(page.locator('.person')).to_have_count(1)
    expect(page.locator('.person')).to_contain_text('김민재')
    page.get_by_role('button', name='김민재 관심 선수', exact=True).click()
    expect(page.locator('.person')).to_have_count(0)
    for path in ['players/2458', 'market', 'squad', 'history']:
        result = page.goto(base+path)
        assert result.status == 200 and 'text/html' in result.headers['content-type']
        if path.startswith('players/'):
            expect(page.locator('dialog')).to_contain_text('김민재')
        else:
            expect(page.locator('h1')).to_have_text('선수 시장')
            if path != 'market':
                expect(page).to_have_url(base)
    assert not page.context.cookies()
    assert not errors, errors
    print('Pages browser', width, 'OK')
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    version = browser.new_page().goto(base+'version.json')
    assert 'no-cache' in version.headers['cache-control']
    assert version.json() == dict(commit=os.getenv('CF_PAGES_COMMIT_SHA'), mode='market-preview')
    for width in [390, 1360]:
        check(browser, width)
    browser.close()
