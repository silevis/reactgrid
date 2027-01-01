import { visit } from '../../common/visit';
import { config } from '../../../../src/test/testEnvConfig';
import { Utilities } from '../../common/utils';

const utils = new Utilities(config);

context('Copy / Cut / Paste', () => {

    beforeEach(() => {
        visit();
    });

    function selectDateCell(): void {
        utils.getCell(4, 1).then(($cell) => {
            const cell = $cell[0].getBoundingClientRect();
            const grid = $cell.closest('.test-grid-container')[0].getBoundingClientRect();
            const x = cell.left - grid.left + cell.width / 2;
            const y = cell.top - grid.top + cell.height / 2;
            utils.selectCell(x, y);
        });
    }

    function pasteDates(text: string): void {
        const clipboardData = new DataTransfer();
        clipboardData.setData('text/plain', text);
        selectDateCell();
        cy.focused().trigger('paste', { clipboardData, force: true });
    }

    it('should paste spreadsheet dates with unpadded days and months', () => {
        pasteDates('11/6/2025\n11/10/2025\n1/15/2026');
        utils.getCell(4, 1).should('contain.text', '6 listopada 2025');
        utils.getCell(4, 2).should('contain.text', '10 listopada 2025');
        utils.getCell(4, 3).should('contain.text', '15 stycznia 2026');
    });

    it('should paste dates on every row of a CRLF-delimited column', () => {
        pasteDates('11/10/2025\r\n11/06/2025\r\n');
        utils.getCell(4, 1).should('contain.text', '10 listopada 2025');
        utils.getCell(4, 2).should('contain.text', '6 listopada 2025');
    });

    it('should not roll invalid leap days into March', () => {
        pasteDates('2/29/2024\n2/29/2025');
        utils.getCell(4, 1).should('contain.text', '29 lutego 2024');
        utils.getCell(4, 2).should('have.text', '');
    });

    it('should paste ISO dates and Excel dates with abbreviated months as local dates', () => {
        pasteDates('2025-07-08\n9-Jul-25 \n29-Feb-24\n29-Feb-25\n2025-02-29');
        utils.getCell(4, 1).should('contain.text', '8 lipca 2025');
        utils.getCell(4, 2).should('contain.text', '9 lipca 2025');
        utils.getCell(4, 3).should('contain.text', '29 lutego 2024');
        utils.getCell(4, 4).should('have.text', '');
        utils.getCell(4, 5).should('have.text', '');
    });

    it('should paste the same spreadsheet dates from the context menu', { browser: '!firefox' }, () => {
        cy.window().then((win) => {
            cy.stub(win.navigator.clipboard, 'read').resolves([]);
            cy.stub(win.navigator.clipboard, 'readText').resolves('11/6/2025\r\n8-Jul-25\r\n');
        });
        utils.getCell(4, 3).invoke('text').as('nextDate', { type: 'static' });
        selectDateCell();
        utils.getCell(4, 1).rightclick({ force: true });
        utils.getContextMenuOption().contains('Paste').click();
        utils.getCell(4, 1).should('contain.text', '6 listopada 2025');
        utils.getCell(4, 2).should('contain.text', '8 lipca 2025');
        cy.get('@nextDate').then((text) => utils.getCell(4, 3).should('have.text', text));
    });

    it.skip('should copy values between the same cell types', () => { // 🔴

        // utils.selectCell(config.cellWidth + utils.getCellXCenter(), 200);
        // cy.focused().trigger('cut', {
        //     force: true,
        //     log: true,
        //     clipboardData: 'sdfds',
        //     bubbles: true,
        // });

        // cy.wait(5000);


        // cy.focused().trigger('paste', {
        //     force: true,
        //     log: true,
        // });
    });

    it.skip('should not update selection after paste is not handled', () => { // 🔴

    });

});
