# Personal brand sovereignty pack — pointer

**Canon home (intended):** [`thesovereignman/personalbrand`](https://github.com/thesovereignman/personalbrand)

This Service Ghost tree held the first workshop draft under [`docs/sovereignty-book/`](../sovereignty-book/). **Personal-brand doctrine should live in `personalbrand`, not in Job Capture GTM.**

## What’s packaged for personalbrand

| Path in personalbrand | Contents |
|-----------------------|----------|
| `brand/Sovereignty-Brand-Bible.md` | Locked brand bible |
| `sovereignty-book/` | Thesis, chapters, laws, ladder, fences, skills, cover |
| `canvases/sovereignty-book.canvas.tsx` | Tabbed viewer |
| `README.md` | Repo index |

## Push from your Mac (cloud agent got 403 on personalbrand)

```bash
# Option A — from the artifact tarball
mkdir -p ~/personalbrand-tmp && cd ~/personalbrand-tmp
curl -L -o pack.tgz '<download personalbrand-sovereignty-book.tar.gz>'
# or copy from cloud artifacts
git clone git@github.com:thesovereignman/personalbrand.git
cd personalbrand
git checkout -b cursor/sovereignty-book-workshop-6430
tar -xzf /path/to/personalbrand-sovereignty-book.tar.gz
git add -A
git commit -m "Add Sovereignty Stack book workshop to personal brand canon"
git push -u origin cursor/sovereignty-book-workshop-6430
```

```bash
# Option B — git bundle (preserves the commit)
git clone git@github.com:thesovereignman/personalbrand.git
cd personalbrand
git fetch /path/to/personalbrand-sovereignty-book.bundle cursor/sovereignty-book-workshop-6430:cursor/sovereignty-book-workshop-6430
git checkout cursor/sovereignty-book-workshop-6430
git push -u origin cursor/sovereignty-book-workshop-6430
```

After personalbrand is updated, trim or replace `docs/sovereignty-book/` here with this pointer only (optional cleanup PR).
