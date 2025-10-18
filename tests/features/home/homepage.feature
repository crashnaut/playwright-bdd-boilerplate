Feature: Home Page

  @home @smoke
  Scenario: User visits home page
    Given the user is on the home page
    Then the page title should be visible
    And the hero section should be displayed

  @home
  Scenario: User navigates to login from home page
    Given the user is on the home page
    When the user clicks the login button
    Then the user should be on the login page

