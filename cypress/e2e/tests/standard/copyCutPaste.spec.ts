import { visit } from '../../common/visit';
import { config } from '../../../../src/test/testEnvConfig';
import { Utilities } from '../../common/utils';

const utils = new Utilities(config);

context('Copy / Cut / Paste', () => {

    beforeEach(() => {
        visit();
    });

    function pasteDates(text: string): void {
        const clipboardData = new DataTransfer();
        clipboardData.setData('text/plain', text);
        utils.getCell(4, 1).then(($cell) => {
            const cell = $cell[0].getBoundingClientRect();
            const grid = $cell.closest('.test-grid-container')[0].getBoundingClientRect();
            utils.selectCell(cell.left - grid.left + cell.width / 2, cell.top - grid.top + cell.height / 2);
        });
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
