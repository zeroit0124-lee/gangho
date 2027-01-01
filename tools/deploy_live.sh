set -e
cd /home/claude/gangho; G="git -c user.name=DOLee -c user.email=zeroit0124-lee@users.noreply.github.com"; H=$(git rev-parse --short HEAD)
git fetch -q --depth=1000 origin +refs/heads/main:refs/remotes/origin/main; M=$(git rev-parse --short origin/main); [ "$M" = "$1" ] || { echo STOP $M; exit 1; }
rm -rf /tmp/w/dl; git worktree prune; git worktree add -q -b deploy-live /tmp/w/dl origin/main; cd /tmp/w/dl
rm -rf js; cp /tmp/w/livebuild/index.html .; cp -r /tmp/w/livebuild/js .; cp -r /tmp/w/livebuild/assets/. assets/
git add -A; echo "dev 변경: $(git diff --cached --name-only | grep -c '^dev/' || true) · 삭제: $(git diff --cached --diff-filter=D --name-only | wc -l)"; git diff --cached --name-only | sed 's#/.*##' | sort | uniq -c; git diff --cached --stat | tail -1
[ "$(git diff --cached --name-only | grep -c '^dev/')" = 0 ] && $G commit -qm "본섭 V2 (v2-rebuild $H)" && git push origin deploy-live:main 2>&1 | tail -1
cd /home/claude/gangho; git worktree remove --force /tmp/w/dl; git branch -D deploy-live
