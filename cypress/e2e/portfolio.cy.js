describe('Portfolio release', () => {
  it('protects direct navigation and lets an administrator manage a project', () => {
    cy.visit('/projects');
    cy.location('pathname').should('eq', '/signin');
    cy.get('input[name=email]').type('lab-admin@example.com');
    cy.get('input[name=password]').type('LabAdmin123!', { log: false });
    cy.get('form').contains('button', /^Sign in$/i).click();
    cy.location('pathname').should('eq', '/projects');

    cy.contains('button', 'Add record').click();
    cy.get('input[name=title]').type('Cypress Portfolio Project');
    cy.get('input[name=completion]').type('2026-11-27');
    cy.get('textarea[name=description]').type('Project created through the portfolio form.');
    cy.contains('button', 'Create record').click();
    cy.contains('Project created successfully.').should('be.visible');

    cy.get('[aria-label="Edit Cypress Portfolio Project"]').click();
    cy.get('input[name=title]').clear().type('Cypress Project Updated');
    cy.contains('button', 'Save changes').click();
    cy.contains('Project updated successfully.').should('be.visible');
    cy.reload();
    cy.contains('Cypress Project Updated').should('be.visible');
    cy.screenshot('admin-project-persisted', { capture: 'runner' });

    cy.get('[aria-label="Delete Cypress Project Updated"]').click();
    cy.contains('button', 'Delete record').click();
    cy.contains('Project deleted successfully.').should('be.visible');
    cy.contains('Cypress Project Updated').should('not.exist');
    cy.contains('button', 'Sign out').click();
    cy.location('pathname').should('eq', '/');
    cy.contains('button', 'Sign in to portfolio').should('be.visible');
    cy.visit('/projects');
    cy.location('pathname').should('eq', '/signin');
  });

  it('registers a read-only viewer and opens each portfolio section', () => {
    cy.visit('/signup');
    cy.get('input[name=name]').type('Lab Viewer');
    cy.get('input[name=email]').type('lab-viewer@example.com');
    cy.get('input[name=password]').type('LabViewer123!', { log: false });
    cy.get('input[name=confirmPassword]').type('LabViewer123!', { log: false });
    cy.contains('button', 'Create user account').click();
    cy.location('pathname').should('eq', '/projects');
    cy.contains('You are signed in with the').should('be.visible');
    cy.contains('button', 'Add record').should('not.exist');
    cy.screenshot('viewer-read-only', { capture: 'runner' });
    cy.contains('button', /^Contacts$/).click();
    cy.location('pathname').should('eq', '/contacts');
    cy.contains('button', /^Education$/).click();
    cy.location('pathname').should('eq', '/education');
  });
});
