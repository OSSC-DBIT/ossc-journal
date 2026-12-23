So you want to make your first open-source contribution but every repo looks intimidating and every guide assumes you already know Git. This post fixes that. By the end you will have forked a project, made a change, and opened a pull request, using the exact commands we use.

## The mental model

An open-source contribution is a loop:

1. **Fork** the project to your own account.
2. **Clone** your fork to your computer.
3. **Branch**, then make your change.
4. **Commit** and **push** it to your fork.
5. Open a **pull request** back to the original project.

That is the whole game. Everything else is detail.

![Fork, clone, branch, commit, then open a pull request, then sync and repeat.](assets/img/inline/contribution-loop.svg)

## Step 1: Fork and clone

Click **Fork** on the repository page, then copy your fork's URL and clone it:

```bash
git clone https://github.com/<your-username>/<repo>.git
cd <repo>
```

Now connect the original project as a remote called `upstream` so you can stay in sync:

```bash
git remote add upstream https://github.com/OSSC-DBIT/<repo>.git
git remote -v
```

## Step 2: Make a branch

Never work directly on `main`. Create a branch named after what you are doing:

```bash
git checkout -b fix/typo-in-readme
```

Make your change in your editor, then check what you touched:

```bash
git status
git diff
```

## Step 3: Commit with a clear message

A good commit message says *what* changed and *why* in one line:

```bash
git add README.md
git commit -m "docs: fix broken setup link in README"
```

Here is a tiny helper you can drop in your shell profile to see a cleaner log:

```bash
git config --global alias.lg "log --oneline --graph --decorate -20"
git lg
```

## Step 4: Push and open the pull request

Push your branch to *your* fork:

```bash
git push -u origin fix/typo-in-readme
```

GitHub prints a link to open a pull request. Click it, write a short description of what you did, and submit. A maintainer will review it.

## Keeping your fork up to date

Projects move while your pull request is open. Sync with upstream like this:

```bash
git checkout main
git fetch upstream
git merge upstream/main
git push origin main
```

## Common mistakes, and the fix

| Mistake | What happens | Fix |
| --- | --- | --- |
| Working on `main` | Messy, hard to update | Always branch first |
| Huge pull request | Hard to review | Keep changes small and focused |
| Vague commit message | Reviewers guess | Say what and why |
| Never syncing | Merge conflicts | `fetch upstream` often |

## Your turn

Head to our [GitHub organization](https://github.com/OSSC-DBIT), find an issue labelled `good first issue`, and run the loop above. Your first pull request does not need to be clever. A typo fix counts. The point is to go around the loop once, so the second time feels like nothing.

Welcome to open source.
