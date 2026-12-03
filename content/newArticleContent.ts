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

Keep database queries in functions rather than spreading SQL across the menu. This makes it easier to change the interface and test the behavior. For a broader design example, explore the [library management system walkthrough](/blog/library-management-system-python), and use [Python project structure](/blog/python-project-structure) when the single file starts to feel crowded. For automated checks, continue with [Python testing for beginners](/blog/python-testing-for-beginners).

## Frequently asked questions

### Is SQLite the same as SQL?

No. SQL is a language for working with relational data. SQLite is one database engine that understands SQL, with its own supported features and syntax. Other engines also use SQL but can behave differently.

### Does SQLite need an internet connection?

No. A normal SQLite database is a local file accessed by your application. Your application can still use a network for other features, but SQLite itself does not require a database server for this setup.

### Can I use SQLite for a real application?

Yes, when its deployment and concurrency characteristics fit the application. Assess the number of writers, data size, reliability needs, backup process, and access requirements instead of choosing only by project size.
`,
};
