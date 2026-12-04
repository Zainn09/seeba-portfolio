/** Original long-form guides, keyed by article slug. */
export const newArticleContent: Record<string, string> = {
  "python-testing-for-beginners": `# Python Testing for Beginners: Build Confidence One Small Check at a Time

A program can work once and still fail tomorrow. A test is a small, repeatable check that compares what your code actually does with what you expect it to do. It does not prove that a program is perfect, but it gives you a fast way to notice when a change breaks an important behavior.

In this guide you will build a simple library fine calculator and test it with Python's built-in \`unittest\` module. You will see normal cases, edge cases, exceptions, test discovery, and a practical way to add testing to an existing project. You only need a basic understanding of Python functions. If those are new, start with [Python functions](/blog/python-functions-guide).

## The basic testing loop

![A testing loop showing a rule becoming a test, a code change, a test run, and feedback](/images/blog/python-testing-diagram.svg)

Think of each test as a question: “For this input and this situation, does the result match the rule?” A useful loop has four steps:

1. Write down the behavior you expect.
2. Create a small example that checks that behavior.
3. Run the test and read the result.
4. Change the code or test, then run it again.

Tests are most useful when you can run them repeatedly without manually entering information. Imagine a library application with twenty different rules. Checking every menu option by hand after each change is slow. Automated tests can check the calculation rules in seconds, leaving you more time to try the whole application manually.

## What should you test first?

Start with code that takes an input and returns an output. It is often easier to test than a function that reads from the keyboard, writes a file, and prints several messages at the same time. The goal is not to test every line; it is to check the behaviors that matter to users.

| Test case | Example | Why it matters |
| --- | --- | --- |
| Normal input | A book is three days late | Checks the everyday rule |
| Boundary | A book is zero days late | Checks the edge between states |
| Invalid input | The number of days is negative | Checks that bad data is rejected |
| Repeated use | Run the same test twice | Helps reveal unwanted shared state |

For a record manager you might test whether searching finds the right student, whether adding a duplicate ID is rejected, or whether an empty list is displayed safely. The [student management system walkthrough](/blog/student-management-system-python) provides a useful project setting for those ideas.

## Build a small example

Create a folder for practice with two files: \`library.py\` for the function and \`test_library.py\` for the tests. Our fictional library charges 2 units per late day. It does not charge for a book returned on time. This is an example rule, not a real library policy.

Put this in \`library.py\`:

\`\`\`python
def calculate_fine(days_late):
    """Return a fine of 2 units per whole late day."""
    if isinstance(days_late, bool) or not isinstance(days_late, int):
        raise TypeError("days_late must be an integer")
    if days_late < 0:
        raise ValueError("days_late cannot be negative")
    return days_late * 2
\`\`\`

The function returns a number instead of printing it. That separation makes it useful in a console app, a website, or a test. The explicit boolean check matters because Python treats booleans as a kind of integer. The function accepts whole days only, so \`True\` should not quietly mean one day.

You can call it from a menu later: ask for input, convert it to an integer, call \`calculate_fine\`, and show the returned value. Keep input and output separate from the calculation where practical. Read more about handling bad input in [Python error handling](/blog/python-error-handling).

## Write your first automated tests

Now put the following in \`test_library.py\`:

\`\`\`python
import unittest
from library import calculate_fine


class FineTests(unittest.TestCase):
    def test_three_late_days_cost_six(self):
        self.assertEqual(calculate_fine(3), 6)

    def test_zero_late_days_cost_nothing(self):
        self.assertEqual(calculate_fine(0), 0)

    def test_negative_days_are_rejected(self):
        with self.assertRaises(ValueError):
            calculate_fine(-1)

    def test_non_integer_days_are_rejected(self):
        for value in (1.5, "3", True):
            with self.subTest(value=value):
                with self.assertRaises(TypeError):
                    calculate_fine(value)


if __name__ == "__main__":
    unittest.main()
\`\`\`

The class inherits from \`unittest.TestCase\`, which provides the checking tools. Test methods begin with \`test_\`, so the test runner can discover them. \`assertEqual\` checks the expected result; \`assertRaises\` checks the type of error. \`subTest\` reports which input failed without hiding the other inputs in the loop.

From the same folder, run:

\`\`\`bash
python -m unittest discover -v
\`\`\`

On systems where the command is \`python3\`, use \`python3 -m unittest discover -v\` instead. The verbose flag shows individual test names. A successful run ends with \`OK\`; a failure identifies the failing test and gives details about the mismatch. See the [official unittest documentation](https://docs.python.org/3/library/unittest.html) for more options.

## Read a failure without panic

To practice, temporarily change the final line of the function to \`return days_late * 3\` and run the tests again. The three-day test should fail because the actual answer is 9, not 6. Restore the original rule and rerun the suite.

A failure is information, not proof that you are a bad programmer. Read it in this order:

- **Which test failed?** Its name should describe the behavior being checked.
- **What was expected and what appeared instead?** Compare the values carefully.
- **Did the rule change, or did the implementation break it?** A test can be wrong too.
- **Can you reproduce the problem with a smaller input?** Smaller examples are easier to reason about.
- **After a fix, do all tests pass?** A change can fix one case and break another.

If a traceback is unfamiliar, the guide to [debugging strategies](/blog/debugging-strategies) gives a step-by-step approach. Avoid changing the expected value simply to make a test green; first check which behavior is actually correct.

## Arrange, act, and assert

A clear test usually has three parts. You may hear these called arrange, act, and assert:

1. **Arrange:** prepare the input and any required state.
2. **Act:** call the behavior you want to check.
3. **Assert:** compare the result with the expected outcome.

In \`test_three_late_days_cost_six\`, the input is \`3\`, the action is calling the function, and the assertion compares its result with \`6\`. For a more complex test, give these parts separate lines and descriptive variable names. A future reader should understand the intended rule without reading the entire application.

### Name the behavior, not the implementation

A name like \`test_zero_late_days_cost_nothing\` explains the rule. A name like \`test_function_2\` does not. You can change the internal formula later while keeping the same behavior; a good test should still make sense. Avoid testing private implementation details unless there is a clear reason, because that can make harmless refactoring unnecessarily difficult.

## Tests beyond simple functions

Real programs interact with files, databases, networks, and people. A unit test focuses on a small piece of behavior, while an integration test checks how pieces work together. Neither replaces the other.

| Level | What it checks | Library example |
| --- | --- | --- |
| Unit | One small piece of logic | Calculate a late fine |
| Integration | Several parts working together | Save a book and load it back |
| Manual end-to-end | A person follows the whole flow | Use the menu to borrow and return a book |

For file tests, use \`tempfile.TemporaryDirectory\` so the test uses a temporary folder instead of real user data. For database tests, create an isolated test database. If a test talks to an external service, results can depend on the network and the service's state; keep most beginner tests local and deterministic. The [Python tempfile documentation](https://docs.python.org/3/library/tempfile.html) explains safe temporary files and folders.

Testing a real file write and read is different from replacing that operation with a fake. Both can be useful, but be clear about what each test actually covers. Never point experiments at a production database or overwrite someone else's files.

## How much testing is enough?

There is no single number of tests that guarantees quality. Code coverage can show which lines were run, but a line being run does not mean the right outcomes were checked. Focus on risk and behavior: invalid input, money-like calculations, saving data, and important user actions deserve attention early.

For a small project, try this checklist:

- List the most important user actions and their expected results.
- Add at least one normal case and one edge case for each important rule.
- Check likely invalid inputs and the error or message you expect.
- Run tests after a change, before sharing, and after fixing a bug.
- When you find a bug, add a test that reproduces it, then fix it.
- Keep tests independent so they do not depend on execution order.

Do not remove manual testing. A passing calculation test cannot tell you whether a button is hard to find, a message is confusing, or a screen works on a small phone. Use automated checks for repeatable rules and real human inspection for the overall experience.

## A short practice plan

On day one, test a calculator function for addition, zero, and negative numbers. On day two, add a division function and decide how it should handle division by zero. On day three, test a student search with a matching ID and a missing ID. On day four, save and load a record in a temporary folder. On day five, break one rule on purpose, read the failure, and fix it.

The purpose is not to collect test files. It is to make the behavior of your program explicit and easy to check. Continue with [Python project structure](/blog/python-project-structure) to organize the code and tests as your project grows. To practice testing stored records, try the [SQLite and Python guide](/blog/sqlite-python-beginners).

## Frequently asked questions

### Do I need to install a package to test Python?

No. The \`unittest\` module is included in Python's standard library. Other tools such as pytest are available separately, but the built-in module is enough to start learning the process.

### Should I write tests before or after code?

Either can work. Writing a test first can clarify a rule; writing one after a working example can help you learn an unfamiliar feature. The important habit is making the expected behavior clear and running the checks regularly.

### Can passing tests guarantee that my program has no bugs?

No. Tests only check the situations you actually cover, and the tests themselves can contain mistakes. Combine them with careful review, realistic examples, and manual exploration.
`,
  "sqlite-python-beginners": `# SQLite and Python for Beginners: Store Project Data Safely

Your console application can add students, books, or expenses while it is running. Then you close it and everything disappears. Saving a file is one answer; a small database is another. SQLite is a database engine that normally stores its data in a single file, and Python includes a module called \`sqlite3\` for working with it.

This guide builds a tiny book list using a database, explains the SQL behind it, and shows how to avoid common mistakes. You will learn to create a table, insert a record, find records, update data, and delete data. You do not need a separate database server for this example. If storing data in ordinary files is new to you, read [file handling in Python](/blog/python-file-handling) first.

## What is a database, really?

A database is an organized place to store and retrieve information. In a relational database, data is often arranged in tables. A table has columns that describe the fields and rows that hold individual records. SQL, or Structured Query Language, is the language used to ask the database to read or change those records.

![A Python application uses SQL to read and write a SQLite database containing a books table](/images/blog/sqlite-python-diagram.svg)

Imagine a book table with three fields:

| id | title | available |
| --- | --- | --- |
| 1 | Learning Python | 1 |
| 2 | Practical Databases | 0 |

Here \`id\` identifies a row, \`title\` stores text, and \`available\` uses 1 for yes and 0 for no. These are example records, not a complete library system. A real project might also need authors, borrowers, due dates, permissions, and a history of changes.

## Why choose SQLite for a student project?

SQLite can be a good fit for a local application, a prototype, or a small tool with modest write demands. It avoids setting up a separate server and supports useful database features such as transactions and constraints. Its file is still important data: protect it, back it up, and do not assume that a single file means it cannot be lost.

| Choice | Useful when | Things to consider |
| --- | --- | --- |
| Text or CSV file | Data is small and you want a simple portable format | Searches, updates, and relationships need more application code |
| SQLite | A local app needs queries, constraints, and transactions | Many simultaneous writers and remote access require careful design |
| Server database | Multiple applications or users need managed network access | Setup, permissions, and operations are more involved |

SQLite supports multiple readers but only one writer at a time. It is not automatically the right choice for every high-traffic service. The [SQLite guide on when to use SQLite](https://www.sqlite.org/whentouse.html) explains the trade-offs in more detail. For another comparison, see [Cloud Firestore vs SQLite](/blog/cloud-firestore-basics).

## Set up the example

Create a new folder and add a file named \`books.py\`. Open a terminal in that folder. The following examples use the standard library, so a normal Python installation with \`sqlite3\` available is enough; you do not need to install a separate Python package. Running the code creates a local file called \`library.db\` in the current working directory.

Start with this complete, runnable example:

\`\`\`python
import sqlite3


def main():
    connection = sqlite3.connect("library.db")
    try:
        with connection:
            connection.execute("""
                CREATE TABLE IF NOT EXISTS books (
                    id INTEGER PRIMARY KEY,
                    title TEXT NOT NULL,
                    available INTEGER NOT NULL DEFAULT 1
                        CHECK (available IN (0, 1))
                )
            """)
            connection.execute(
                "INSERT INTO books (title) VALUES (?)",
                ("Learning Python",),
            )

        rows = connection.execute(
            "SELECT id, title, available FROM books ORDER BY id"
        ).fetchall()
        for book_id, title, available in rows:
            print(book_id, title, bool(available))
    finally:
        connection.close()


if __name__ == "__main__":
    main()
\`\`\`

Run \`python books.py\`, or \`python3 books.py\` if that is the command on your system. You should see one row printed. Running it again adds another row because the \`INSERT\` runs every time; the table itself is not recreated. This is intentional for the demonstration. Delete the practice database only if you no longer need its contents, and never use that shortcut on real data.

## Understand the table definition

\`CREATE TABLE IF NOT EXISTS\` creates the table only when it is missing. It does **not** update an existing table to match a changed definition. Schema changes in a real project need a planned migration and a backup.

\`INTEGER PRIMARY KEY\` gives each book a unique integer identifier. \`TEXT NOT NULL\` means a title must be supplied. The \`DEFAULT 1\` marks a new book as available unless a different value is given. The \`CHECK\` constraint restricts the available field to 0 or 1. Constraints put important rules close to the data, so more than one part of your application can rely on them.

The connection context manager commits a successful transaction and rolls back if an exception escapes the block. It does **not** close the connection, which is why the example calls \`close()\` in a \`finally\` block. Consult the [Python sqlite3 documentation](https://docs.python.org/3/library/sqlite3.html) for details about connections, transactions, and cursors.

## The four common data operations

CRUD stands for create, read, update, and delete. These are actions on records, not the same as creating the database file itself. Use the following snippets inside a function where \`connection\` is already open. The sample ID \`1\` refers only to a row in your practice database.

### Create a record

\`\`\`python
with connection:
    connection.execute(
        "INSERT INTO books (title, available) VALUES (?, ?)",
        ("Practical Databases", 1),
    )
\`\`\`

The question marks are placeholders. Python passes the values separately from the SQL text. The tuple needs to contain one value for each placeholder; for a single value, remember the trailing comma, as in \`(title,)\`.

### Read records

\`\`\`python
rows = connection.execute(
    "SELECT id, title FROM books WHERE available = ? ORDER BY title",
    (1,),
).fetchall()
for book_id, title in rows:
    print(book_id, title)
\`\`\`

\`SELECT\` chooses columns, \`WHERE\` filters rows, and \`ORDER BY\` makes the order explicit. Without an \`ORDER BY\`, do not assume a particular order. \`fetchall()\` is convenient for a small practice table; for large results, consider iterating over the cursor instead of loading everything at once.

### Update and delete carefully

\`\`\`python
with connection:
    connection.execute(
        "UPDATE books SET available = ? WHERE id = ?", (0, 1)
    )
    connection.execute("DELETE FROM books WHERE id = ?", (1,))
\`\`\`

These two statements are separate demonstrations: the second removes the same practice record that the first updates. Try them separately if you want to inspect each result. The \`WHERE\` clause is essential here. Without it, an update or delete can affect every row. Before a destructive operation, use a \`SELECT\` with the same condition to check your target and make sure you have a usable backup.

## Use placeholders for values

Do not build SQL by joining untrusted input into the query string. A title can contain quotes or text that changes the meaning of a query if it is assembled incorrectly. This is one form of SQL injection. Parameterized queries avoid treating values as SQL instructions:

\`\`\`python
title = input("Book title: ").strip()
rows = connection.execute(
    "SELECT id, title FROM books WHERE title = ?", (title,)
).fetchall()
\`\`\`

Validate input for your application's rules as well: a placeholder protects query structure, but it does not decide whether an empty title is meaningful. Placeholders are for values, not SQL identifiers such as table names or column names. If a user can choose a sort column, map their choice to a fixed allowlist rather than inserting arbitrary text. Read the [OWASP SQL injection prevention guidance](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) for the wider security context.

## Transactions: keep related changes together

A transaction groups database changes so that they can succeed together or be rolled back together. Suppose a future library program records a loan and marks a book unavailable. If one operation succeeds and the other fails, the records could disagree. Put related writes in one transaction and let an exception trigger a rollback rather than silently ignoring it.

A transaction is not a backup, and it does not fix an incorrect rule. It protects the database from being left halfway through a grouped change under normal transaction handling. For multiple users borrowing the same item, you also need appropriate concurrency control and a carefully designed conditional update; a basic transaction alone is not a complete borrowing system.

## Practical habits that prevent trouble

- **Use a stable database path.** A relative path depends on the terminal's current folder; document where your app stores its data.
- **Keep personal information private.** Do not commit real student records, credentials, or database files containing sensitive information to a public repository.
- **Back up and test restoration.** For a live database, use SQLite's supported backup methods instead of assuming a casual file copy is always safe. See the [SQLite backup API](https://www.sqlite.org/backup.html).
- **Close connections.** Use \`try\` and \`finally\`, or a suitable closing helper, even when a query fails.
- **Test with separate data.** Use a temporary database or \`:memory:\` for isolated tests, not your real records. Separate in-memory connections normally have separate databases.
- **Handle errors honestly.** Show a helpful message where appropriate, but do not hide every exception. See [Python error handling](/blog/python-error-handling).

## Turn this into a small project

First, add a menu that lists books and asks for a title. Next, add a search by ID and report clearly when no row exists. Then add a return action that marks a book available again. Finally, write tests for an empty table, a missing ID, a title containing an apostrophe, and an invalid availability value.

Keep database queries in functions rather than spreading SQL across the menu. This makes it easier to change the interface and test the behavior. For a broader design example, explore the [library management system walkthrough](/blog/library-management-system-python), and use [Python project structure](/blog/python-project-structure) when the single file starts to feel crowded. For automated checks, continue with [Python testing for beginners](/blog/python-testing-for-beginners). To fetch information from web services before storing it, see the [Python Requests API tutorial](/blog/python-requests-api-tutorial).

## Frequently asked questions

### Is SQLite the same as SQL?

No. SQL is a language for working with relational data. SQLite is one database engine that understands SQL, with its own supported features and syntax. Other engines also use SQL but can behave differently.

### Does SQLite need an internet connection?

No. A normal SQLite database is a local file accessed by your application. Your application can still use a network for other features, but SQLite itself does not require a database server for this setup.

### Can I use SQLite for a real application?

Yes, when its deployment and concurrency characteristics fit the application. Assess the number of writers, data size, reliability needs, backup process, and access requirements instead of choosing only by project size.
`,
  "python-requests-api-tutorial": `# Python Requests API Tutorial: A Beginner's Guide to HTTP and JSON

A weather app needs a forecast. A study tool needs information about a book. A project dashboard needs the latest details from a code repository. Instead of copying this information by hand, a program can ask another service for it through an API.

In this Python requests API tutorial, you will learn what an API does, make a real GET request, read JSON, handle common errors, and build habits that make network code safer. You should know basic Python functions and dictionaries first. If you need a refresher, visit [Python functions](/blog/python-functions-guide) and [Python dictionaries](/blog/python-dictionaries-explained).

## What is an API?

An application programming interface, or API, is an agreed way for software to communicate. A web API commonly accepts an HTTP request and sends back an HTTP response. You can think of it as a counter: you make a specific request, and the service responds according to its rules.

The service decides which addresses exist, what information you may request, and whether you need permission. An API is not automatically public, free, reliable, or suitable for every use. Always read its documentation and terms before building on it.

![Diagram showing a Python app sending an HTTP request to an API and receiving a JSON response](/images/blog/python-requests-api-diagram.svg)

### The pieces of a request

A typical web request includes a URL, a method, and sometimes headers or a body. A URL identifies the resource; the method describes the kind of action; headers give extra information; and a body can carry data. The server sends a status code, headers, and sometimes a response body.

| Term | Simple meaning | Example |
| --- | --- | --- |
| Endpoint | A URL for a specific API resource | A repository details address |
| Method | The action requested | GET to read information |
| Header | Extra information about a request or response | The expected content type |
| Status code | A short result from the server | 200 for a successful request |
| JSON | A common text format for structured data | A name and description in key-value form |

This guide focuses on reading data with GET. Other methods exist, but their exact behavior depends on the API. HTTP defines the broad meaning; the service documentation tells you what is supported for each endpoint. See [MDN's HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview) for the underlying concepts.

## Install requests in a virtual environment

\`requests\` is a widely used third-party Python package; it is **not** part of the standard library. First create and activate a virtual environment in your project folder. Then install the package with the Python interpreter you plan to use:

\`\`\`bash
python -m venv .venv
# Activate .venv using the command for your operating system.
python -m pip install requests
\`\`\`

On many systems the interpreter is called \`python3\`. Activation commands differ between Windows shells and macOS or Linux. The [Python virtual environments guide](/blog/python-virtual-environments) explains the setup and why keeping project dependencies separate matters. The [official Requests installation instructions](https://requests.readthedocs.io/en/latest/user/install/) cover installation in more detail.

## Make your first GET request

The GitHub public API exposes information about public repositories. The following program asks for details about the public Python repository. It does not require a token for this simple example, though unauthenticated requests have rate limits.

\`\`\`python
import requests

url = "https://api.github.com/repos/python/cpython"

try:
    response = requests.get(
        url,
        headers={"Accept": "application/vnd.github+json"},
        timeout=10,
    )
    response.raise_for_status()
    data = response.json()
    print("Name:", data.get("full_name", "Unknown"))
    print("Description:", data.get("description") or "No description")
except requests.exceptions.JSONDecodeError:
    print("The service did not return valid JSON.")
except requests.exceptions.Timeout:
    print("The request took too long. Try again later.")
except requests.exceptions.HTTPError as error:
    print("HTTP error:", error.response.status_code)
except requests.exceptions.RequestException:
    print("Could not reach the service. Check your connection.")
\`\`\`

Save the code as \`api_example.py\` and run \`python api_example.py\`. The exact description may change because the data belongs to the service. If you have no network access or the service limits your requests, the program should explain the failure instead of silently treating it as valid data.

\`timeout=10\` prevents the request from waiting indefinitely for the connection or incoming data; it is not a strict ten-second limit on the entire download. \`raise_for_status()\` raises an error for unsuccessful 4xx and 5xx responses. Only then do we try to decode JSON. The error handlers cover invalid JSON, timeouts, HTTP errors, and other request failures. The [Requests quickstart](https://requests.readthedocs.io/en/latest/user/quickstart/) explains these behaviors.

### What does response.json() return?

The JSON response is converted into Python values. A JSON object usually becomes a dictionary, and a JSON array becomes a list. Strings, numbers, booleans, and null become their corresponding Python values. The exact structure depends on the endpoint, so inspect the documentation rather than assuming every response has the same fields.

In this example, \`data.get("full_name", "Unknown")\` supplies a fallback if a key is missing. That does not validate the entire response. For a production application, check that the data has the expected types and fields before using it, and avoid displaying private information in logs.

## HTTP status codes in plain English

A status code is a clue about the result, not a replacement for reading the API's documentation. Here are common cases:

| Code | General meaning | A useful next step |
| --- | --- | --- |
| 200 | The request succeeded | Read the response in the expected format |
| 204 | Success with no response body | Do not assume there is JSON to decode |
| 400 | The server could not process the request as sent | Check the endpoint and parameters |
| 401 | Valid authentication is missing or required | Check the service's authentication instructions |
| 403 | The server refuses the request | Check permissions, policy, and rate-limit details |
| 404 | The requested resource was not found | Check the URL and resource name |
| 429 | Too many requests | Wait according to the service's guidance |
| 500 | The server encountered a problem | Try later if appropriate; report persistent issues |

The exact reason for a 403 or 404 can vary. Avoid writing code that assumes every error has one cause. More detail about these codes is available in [MDN's HTTP response status reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status).

## Add query parameters safely

A query parameter changes the information requested without changing the basic endpoint. For example, an API may accept a search term and a maximum number of results. With Requests, pass a dictionary using \`params\` instead of manually joining text into a URL:

\`\`\`python
params = {"q": "python requests", "per_page": 3}
response = requests.get(
    "https://api.github.com/search/repositories",
    params=params,
    headers={"Accept": "application/vnd.github+json"},
    timeout=10,
)
response.raise_for_status()
for repository in response.json().get("items", []):
    print(repository["full_name"])
\`\`\`

Requests handles URL encoding for spaces and special characters. This small snippet shows the parameter syntax; in an actual application put it inside the same kind of error handling used in the complete example. Search endpoints can have different rate limits from other endpoints. The [GitHub REST API documentation](https://docs.github.com/en/rest) describes current limits and endpoint rules.

## Authentication, secrets, and responsible use

Some services require an API key or token. A token is like a password for software. Never place a real token in a public repository, article, screenshot, or shared log. Read it from an environment variable or another appropriate secret manager, and grant only the permissions your project needs.

If a secret is accidentally published, removing it from the latest file may not remove it from history. Revoke or rotate it promptly using the provider's instructions. Do not paste it into a support chat as a troubleshooting shortcut.

Also follow the service's rules:

- Respect rate limits and terms of service.
- Request only the fields and data you need.
- Avoid sending personal or sensitive information without a valid reason and permission.
- Use HTTPS and do not disable certificate verification just to make an error disappear.
- Handle unavailable services gracefully instead of retrying continuously.
- Treat information returned by an outside service as untrusted input.

A rate limit controls how often you can call an API. If the server supplies a \`Retry-After\` header, follow the documented guidance. Retries need a limit and a delay; blindly repeating a write request could create duplicates. A read-only learning example is a safer place to start.

## Turning a response into a useful project

Start with a small goal: show the name, description, and link of one public repository. After that works, split the program into three steps: fetch the data, select the fields you need, and display the result. Separating these jobs makes the project easier to test and change.

Here is a practical checklist for version one:

1. Choose a documented public endpoint and read its usage policy.
2. Make one GET request with a timeout and a clear user agent if required.
3. Handle network, HTTP, and JSON errors without printing secrets.
4. Validate the fields before displaying them.
5. Show a helpful message when data is missing or the service is unavailable.
6. Add tests for successful and failed responses without depending on a live network.
7. Document installation and how to run the program in a README.

For testing, replace the network call in your test with a controlled fake or mock; then separately perform a small manual integration check against the real service when appropriate. Read [Python testing for beginners](/blog/python-testing-for-beginners) for the foundations. If you want to keep selected results between runs, the [SQLite and Python guide](/blog/sqlite-python-beginners) explains local storage.

### Common mistakes to avoid

A common beginner mistake is calling \`.json()\` on every response. Some successful responses have no body, and some errors return HTML. Another is reading a key that does not exist without checking the response shape. Both can cause an otherwise useful program to crash.

Another mistake is trusting a single successful run. Networks fail, APIs change, and rate limits exist. Test an offline or failed response deliberately. If your feature only works when the server answers instantly, it is not ready for normal real-world conditions. Keep your first version small, and use the [debugging guide](/blog/debugging-strategies) when an unexpected response appears.

## Frequently asked questions

### Is requests included with Python?

No. Requests is a third-party package installed separately. Python also has standard-library modules for HTTP, but Requests offers a convenient interface for many common tasks.

### Does every API return JSON?

No. APIs can return JSON, XML, plain text, files, or other formats. Read the endpoint documentation and inspect the response headers and status before choosing how to process it.

### Can I call an API without a key?

Some public endpoints allow unauthenticated requests, often with limits. Others require a key or another form of authentication. Always follow the service's current documentation and usage policy.
`,
  "train-test-split-machine-learning": `# Train Test Split in Machine Learning: A Beginner's Practical Guide

A machine-learning model can seem impressive because it remembers examples it has already seen. That is not the same as making good predictions for new examples. A train test split helps you ask a more useful question: how does the model perform on data kept separate from training?

This guide explains training, validation, and test sets in simple English, walks through a small scikit-learn example, and shows how to prevent data leakage. It is written for learners who know basic Python but are still building their machine-learning foundations. Start with [machine learning basics](/blog/machine-learning-basics) and [what a dataset is](/blog/what-is-a-dataset) if those ideas are new.

## Why split a dataset?

Imagine practicing for a class test using the exact questions and answers that will appear in the exam. A high mark might only show that you memorized those questions. To understand what you learned, you need a fair check using questions you did not practice on.

A model has a similar problem. During training, it adjusts its parameters using examples. If you report performance only on those same examples, the score can look better than performance on new data. Splitting off a test set gives you one way to estimate performance on unseen examples, provided the split resembles the situation where the model will actually be used.

![Diagram showing data split into training and test sets, with training used to fit a model and test data used for final evaluation](/images/blog/train-test-split-diagram.svg)

A split is not a guarantee. A small or unrepresentative test set can give a misleading result, and future data can differ from today’s data. Treat a test score as an estimate with limits, not as a promise.

## Training, validation, and test sets

| Dataset | Main purpose | What it should not do |
| --- | --- | --- |
| Training | Fit the model and learn preprocessing values | Stand in for a final unseen evaluation |
| Validation | Compare choices and tune the model | Become part of the final test set |
| Test | Estimate final performance after choices are made | Guide repeated model or feature changes |

A simple exercise may use one train/test split and no separate tuning. For a larger project, use a validation set or cross-validation on the training portion to choose features and settings. Then evaluate the chosen approach on the held-out test set. If you repeatedly change your model after looking at the test score, the test set begins to influence your decisions and stops being an independent final check.

### What split percentage should you choose?

An 80/20 train/test split is a common starting example, not a universal rule. With 1,000 rows, it puts about 800 in training and 200 in testing. With only 30 rows, a 20% test set has six rows, so one wrong prediction changes the score a lot. A large dataset might need a different proportion.

Choose a split based on dataset size, class balance, the cost of an error, and how the result will be used. Keep enough examples in each important group to make the evaluation meaningful. For an introduction to dataset quality, revisit [what a dataset is](/blog/what-is-a-dataset).

## A runnable scikit-learn example

This example uses the iris dataset bundled with scikit-learn. Each row describes a flower; the goal is to classify its species. This is a learning dataset, not evidence that the same method will work on every real problem. The dataset is loaded locally after installation; no external download is required at runtime.

In a fresh virtual environment, install the package:

\`\`\`bash
python -m pip install scikit-learn
\`\`\`

Save the following as \`iris_split.py\` and run it with \`python iris_split.py\`:

\`\`\`python
from sklearn.datasets import load_iris
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

baseline = DummyClassifier(strategy="most_frequent")
baseline.fit(X_train, y_train)

model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
model.fit(X_train, y_train)
predictions = model.predict(X_test)

print("Baseline accuracy:", accuracy_score(y_test, baseline.predict(X_test)))
print("Model accuracy:", accuracy_score(y_test, predictions))
print(classification_report(y_test, predictions, zero_division=0))
\`\`\`

The code first separates the features \`X\` from the labels \`y\`, then puts 20% of rows in the test set. \`random_state=42\` makes this particular random split reproducible under the same setup; the number 42 has no special statistical power. \`stratify=y\` attempts to preserve class proportions in both sets. Stratification needs enough examples of each class; it is not a substitute for a representative dataset.

The baseline predicts the most frequent training class. Comparing with a simple baseline helps answer whether the more complex model is doing something useful. The pipeline fits the scaler and classifier using training data, then applies the learned transformation when predicting test data. See the official [train_test_split reference](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html) and [pipeline documentation](https://scikit-learn.org/stable/modules/compose.html#pipeline) for parameter details.

### Reading the results

Accuracy is the fraction of predictions that are correct. If 27 of 30 predictions are right, accuracy is 0.90, or 90%. The printed classification report also includes precision and recall for each class. Precision asks, among items predicted as a class, how many were correct. Recall asks, among actual items of a class, how many the model found.

A high accuracy is not always good enough. If 99 out of 100 transactions are legitimate, a model that predicts “legitimate” every time gets 99% accuracy but misses every fraudulent transaction. Which metric matters depends on the problem and the consequences of mistakes. The [scikit-learn metrics guide](https://scikit-learn.org/stable/modules/model_evaluation.html) explains these measures in depth.

## Data leakage: the mistake that makes scores look better

Data leakage happens when information that would not be available at prediction time influences model building or evaluation. It can create an overly optimistic score. Leakage is often accidental and easy to miss because the code still runs.

| Leakage example | Why it is a problem | Better approach |
| --- | --- | --- |
| Fit a scaler on all rows before splitting | Test-set statistics influence training | Split first and fit the scaler on training rows |
| Use an outcome recorded after a decision | The feature would not exist when predicting | Use only information available at prediction time |
| Put the same person in both sets | Related records can make the test too easy | Split by person when evaluating new people |
| Train on future dates to predict earlier dates | The evaluation does not match future use | Use a chronological split when appropriate |

A pipeline helps keep preprocessing and model fitting together. During cross-validation, a pipeline is fitted separately on each training fold, reducing the risk that a transform learns from its validation fold. It cannot automatically detect a feature that contains a future outcome, so you still need to understand your data. Read [scikit-learn's common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html) for examples and recommendations.

## Random, time-based, and group splits

A random split can be reasonable when rows are independent and drawn from the same kind of population you expect later. But not every dataset fits that assumption. The right split should reflect the situation you want to evaluate.

### Data ordered by time

Suppose you want to predict tomorrow's sales from information available today. Randomly mixing older and newer rows can let the model learn from the future while being evaluated on the past. A chronological split trains on an earlier period and tests on a later period. Some problems also need a gap between periods to prevent overlapping windows from leaking information.

### Multiple rows from the same person or item

If a dataset includes many observations from each student, patient, or customer, random row splitting may place the same person in both sets. The model may recognize familiar patterns rather than generalize to new people. If the real task is predicting for unseen people, split by person or another appropriate group. The [cross-validation documentation](https://scikit-learn.org/stable/modules/cross_validation.html) describes grouped and time-aware approaches.

Neither approach is automatically correct for every task. If the real goal is predicting a future event for an existing customer, time may matter more than whether the customer appears in both periods. Define the deployment question before choosing the split.

## Cross-validation without the mystery

Cross-validation repeats training and validation over several partitions, often called folds. In five-fold cross-validation, the training portion is divided into five parts. The model trains on four parts and validates on the remaining part, then repeats until each part has served as validation once.

This gives a set of scores instead of relying on one validation split. The variation can reveal that a model is sensitive to the particular samples chosen. It does not create new independent data, and the folds must still respect time or group structure when those matter. Keep a final test set separate if you need an independent estimate after tuning.

Cross-validation can take longer because it trains the model multiple times. Start with a simple baseline and a small experiment before trying many models. If you search hundreds of settings, your validation process can itself become overfit; the final test set remains valuable precisely because it was not used for those choices.

## A practical workflow for your first project

1. Define the prediction and when it will be made. Write down what information will be available at that moment.
2. Inspect the source and quality of your data. Ask whether it represents the people or situations where the model will be used.
3. Set aside a test set using a split appropriate for random, grouped, or time-based data.
4. Create a simple baseline so your model has a meaningful comparison.
5. Fit preprocessing and models on training data only. Use a pipeline where possible.
6. Compare candidates with validation data or cross-validation inside the training set.
7. Evaluate the chosen model on the held-out test set and report the metric, split, and limitations.
8. Check important groups and examples, not just one average score.

For an example of building toward a first model, read the [free machine learning path](/blog/free-ml-learning-path). The [supervised versus unsupervised guide](/blog/supervised-vs-unsupervised) helps you understand when labeled outcomes are available.

## Common questions to ask before trusting a score

- Is this test data genuinely separate from the data used to make choices?
- Would every feature exist at the time a real prediction is made?
- Are duplicates, related records, or future observations crossing the split?
- Does the test set include enough examples of the cases that matter?
- How does the model compare with a simple baseline?
- Could the score change because the dataset is small or unrepresentative?
- What happens when the model makes a mistake, and who might be affected?

A model evaluation is a conversation between the data, the problem, and the people affected by the result. One number cannot answer all those questions. Keep notes about the dataset, split, metric, and decisions so another person can understand and repeat your work.

## Frequently asked questions

### Is an 80/20 split always best?

No. It is a useful starting point for some datasets, but the right ratio depends on the number of examples, class balance, the evaluation goal, and the cost of mistakes.

### What is the difference between validation and test data?

Validation data helps compare and tune choices. Test data is kept separate until those choices are made, so it can provide a more independent final estimate.

### Does a fixed random seed improve accuracy?

No. A fixed seed makes a particular random split reproducible in the same setup. It does not guarantee a representative split or better performance.
`,
};
