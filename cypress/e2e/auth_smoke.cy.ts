describe("LaunchOps UI", () => {
  it("loads app (will redirect to Auth0 if not authenticated)", () => {
    cy.visit("/");
    cy.contains(/Redirecting to login|Loading session/i).should("exist");
  });
});
