"""Open the extracted file entry point in Chromium with network disabled."""
from pathlib import Path
import argparse
import json
from pypdf import PdfReader
from playwright.sync_api import sync_playwright

NAMES = ['boardroom','investment-register','scenario-simulator','capital-allocation',
         'plant-readiness','committee-decisions','benefits-realisation']
TITLES = ['Commercial Boardroom','Investment Register','Scenario Simulator','Capital Allocation',
          'Plant & Delivery Readiness','Investment Committee Decisions','Benefits Realisation']

def main(root, captures, print_file, chromium):
    root, captures = root.resolve(), captures.resolve()
    captures.mkdir(parents=True, exist_ok=True)
    errors, remote = [], []
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-background-networking','--disable-component-update'])
        context=browser.new_context(offline=True, viewport={'width':1440,'height':1000},accept_downloads=True)
        def block(route):
            remote.append(route.request.url)
            route.abort()
        context.route('http://**/*',block)
        context.route('https://**/*',block)
        page=context.new_page()
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto((root/'index.html').as_uri())
        assert not page.evaluate('navigator.onLine')
        def nav(i):
            page.locator('#navigation button').nth(i).click()
            assert page.locator('h1').first.inner_text()==TITLES[i]
        def screenshot(name):
            page.evaluate('window.scrollTo(0,0)')
            page.screenshot(path=str(captures/(name+'.png')),full_page=True)
        def export(label):
            with page.expect_download() as pending:
                page.get_by_role('button',name=label,exact=True).click()
            return json.loads(pending.value.path().read_text())
        assert '₹360.0 L' in page.locator('.hero').inner_text()
        assert '₹194.6 L' in page.locator('.kpis').first.inner_text()
        assert '₹314.0 L' in page.locator('#content').inner_text()
        assert page.get_by_role('group',name='Labelled NPV bridge').locator('.barrow strong').count()==6
        assert '8,84,728' in page.locator('#content').inner_text()
        page.get_by_text('View matched FYTD period and changes',exact=True).click()
        assert '8,12,216' in page.locator('#content').inner_text()
        screenshot('01-boardroom')
        page.get_by_role('button',name='Trace orders, capacity and quote').click()
        assert page.locator('#operating').is_visible()
        assert '2,30,956' in page.locator('#operating').inner_text()
        page.get_by_text('Open the 12-month capacity bridge',exact=True).click()
        assert page.get_by_role('region',name='Forward monthly demand and capacity').locator('tbody tr').count()==12
        page.get_by_text('View 24 closed months and backlog reconciliation',exact=True).click()
        assert page.get_by_role('region',name='Twenty-four months of closed operating history').locator('tbody tr').count()==24
        page.get_by_text('View installed vendor pricing',exact=True).click()
        assert 'Q-M-026' in page.locator('#operating').inner_text()
        page.screenshot(path=str(captures/'10-operating-evidence.png'),full_page=False)
        nav(0)
        page.emulate_media(media='print')
        page.pdf(path=str(print_file),prefer_css_page_size=True,print_background=True)
        pdf=PdfReader(print_file)
        assert len(pdf.pages)==1
        pdf_text=pdf.pages[0].extract_text()
        assert all(x in pdf_text for x in ('Capital decision brief','Riya Sen','2026-12-04','Downside replacement','Closed FYTD'))
        page.emulate_media(media='screen')
        nav(1)
        assert '₹181.1 L' in page.locator('#content').inner_text()
        assert 'Annual cash flows' in page.locator('#content').inner_text()
        screenshot('02-investment-register')
        nav(2)
        screenshot('03-scenario-simulator')
        page.select_option('#scenario','Downside')
        assert '83.0%' in page.locator('#content').inner_text()
        assert 'Entered:' in page.locator('#content').inner_text()
        assert page.get_by_role('group',name='Standalone NPV by utilisation, in INR lakh').locator('.barrow strong').count()==7
        screenshot('09-base-to-downside')
        nav(0)
        assert '₹386.4 L' in page.locator('.hero').inner_text()
        assert '₹48.7 L' in page.locator('.kpis').first.inner_text()
        assert 'Defer' in page.locator('.insight').inner_text()
        page.get_by_role('button',name='Open investment assumptions and cash flows').click()
        assert page.locator('#project').input_value()=='M'
        assert page.locator('#scenario').input_value()=='Downside'
        assert 'Not reached' in page.locator('#content').inner_text()
        nav(2)
        page.locator('[name=budget]').fill('360')
        page.get_by_role('button',name='Apply custom assumptions').click()
        assert page.locator('#scenario').input_value()=='Custom'
        nav(3)
        assert '₹43.2 L' in page.locator('.kpis').first.inner_text()
        assert 'Maximum all-in quote' in page.locator('.insight').inner_text()
        model=export('Export model')
        assert len(model['operatingEvidence']['history'])==24
        assert model['scenario']['budget']==36000000 and model['comparison']['best']['head']>=0
        page.get_by_role('button',name='Load boardroom scenario').click()
        nav(3)
        screenshot('04-capital-allocation')
        nav(4)
        assert 'FY 2026–27' in page.locator('#content').inner_text()
        screenshot('05-plant-readiness')
        nav(5)
        page.get_by_role('button',name='Record decision').click()
        page.locator('[name=status]').select_option('Deferred')
        page.get_by_role('button',name='Record decision').click()
        assert 'reviewer reason' in page.locator('#feedback').inner_text()
        page.locator('[name=status]').select_option('Approved with conditions')
        page.locator('[name=evidence]').fill('DEMO-LOADING-001')
        page.locator('[name=condition]').fill('Verify at least 230956 incremental sold pairs per year and rerun the stressed allocation.')
        page.locator('[name=note]').fill('Conditional approval. Keep purchase order on hold pending verification.')
        page.get_by_role('button',name='Record decision').click()
        assert 'Approved with conditions recorded' in page.locator('#feedback').inner_text()
        screenshot('06-committee-decisions')
        original=export('Export decisions JSON')
        assert len(original['events'])==2 and original['events'][-1]['scenario']['name']=='Base'
        page.select_option('#scenario','Downside')
        assert export('Export decisions JSON')==original
        page.reload()
        context.set_offline(True)
        nav(5)
        assert 'Approved with conditions' in page.locator('#content').inner_text()
        page.get_by_role('button',name='Record decision').click()
        assert 'verification reference' in page.locator('#feedback').inner_text()
        page.locator('[name=verification]').fill('VERIFIED-DEMAND-001')
        page.get_by_role('button',name='Record decision').click()
        assert len(export('Export decisions JSON')['events'])==3
        page.locator('#import').set_input_files({'name':'original.json','mimeType':'application/json','buffer':json.dumps(original).encode()})
        assert 'Imported 2' in page.locator('#feedback').inner_text()
        page.locator('#import').set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':b'{"schema":0}'})
        assert 'Import failed' in page.locator('#feedback').inner_text()
        assert export('Export decisions JSON')==original
        nav(6)
        assert 'Investigate' in page.locator('.insight').inner_text()
        assert 'kWh' in page.locator('.kpis').first.inner_text()
        screenshot('07-benefits-realisation')
        page.select_option('#pilot','PKG-P')
        assert 'hours' in page.locator('.kpis').first.inner_text()
        assert 'Not applicable' in page.locator('.kpis').first.inner_text()
        page.select_option('#plant','KOL')
        assert 'No commissioned pilots' in page.locator('#content').inner_text()
        page.select_option('#plant','all')
        page.set_viewport_size({'width':390,'height':844})
        nav(0)
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
        screenshot('08-mobile-boardroom')
        nav(6)
        nav(1)
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
        assert not errors and not remote,(errors,remote)
        browser.close()
    print('PASS: Offline file:// launch, no HTTP(S) requests, seven workspaces, ten screenshots and mobile navigation.')
    print('PASS: Base/Downside/Custom updates, chart labels, evidence drill-through, FY timing, model export and one-page print.')
    print('PASS: Reason/verification guards, saved decision reload, immutable scenario snapshot, export/import and invalid import rejection.')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('root',type=Path)
    parser.add_argument('captures',type=Path)
    parser.add_argument('print_file',type=Path)
    parser.add_argument('--chromium',default='/usr/bin/chromium')
    args=parser.parse_args()
    main(args.root,args.captures,args.print_file,args.chromium)
