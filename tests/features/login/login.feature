Feature: User Login

  @login @smoke
  Scenario: Successful login with valid credentials
    Given the user is on the login page
    When the user enters email "test@example.com"
    And the user enters password "SecurePassword123!"
    And the user clicks the submit button
    Then the user should be logged in

  @login
  Scenario: Login fails with invalid credentials
    Given the user is on the login page
    When the user enters email "invalid@example.com"
    And the user enters password "WrongPassword"
    And the user clicks the submit button
    Then an error message should be displayed

  @login
  Scenario Outline: Login with different user types
    Given the user is on the login page
    When the user logs in with email "<email>" and password "<password>"
    Then the login should "<result>"

    Examples:
      | email              | password          | result  |
      | admin@example.com  | AdminPass123!     | succeed |
      | user@example.com   | UserPass123!      | succeed |
      | invalid@test.com   | WrongPassword     | fail    |

