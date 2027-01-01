<?php

namespace App;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpKernel\Exception\HttpException;

class Github
{
    private function fetch(string $path, bool $optional = false)
    {
        return Cache::remember('lens:'.sha1($path), 300, function () use ($path, $optional) {
            $client = Http::acceptJson()->withUserAgent('RepoLens')->withoutRedirecting()->timeout(18);
            if ($token = config('github.token')) {
                $client = $client->withToken($token);
            }
            try {
                $r = $client->get('https://api.github.com/'.(str_starts_with($path, 'search/issues?') ? $path : "repos/$path"));
            } catch (ConnectionException) {
                abort(502, 'Cannot connect to GitHub. Check network connectivity and retry.');
            }
            if ($r->status() == 404 && $optional) {
                return ['missing' => true];
            }
            if (! $r->successful()) {
                abort(match ($r->status()) {
                    404 => 404,409 => 409,403 => $r->header('X-RateLimit-Remaining') === '0' ? 429 : 403,429 => 429,default => 502
                }, match ($r->status()) {
                    404 => 'Public repository or file not found.',
                    409 => 'Empty repository. Push your first commit to begin.',
                    429 => 'GitHub rate limit reached. Try again later.',
                    401 => 'GitHub rejected the server token.',
                    403 => $r->header('X-RateLimit-Remaining') === '0' ? 'GitHub rate limit reached. Retry after reset.' : 'GitHub denied access to this resource.',
                    default => 'GitHub request failed. Check the current repository URL or retry later.'
                });
            }

            return [$r->json(), $r->header('Link')];
        });
    }

    public function __invoke(string $owner, string $repo, string $section)
    {
        $id = "$owner/$repo";
        [$m] = $this->fetch($id);
        abort_unless(($m['visibility'] ?? null) === 'public' && ! $m['private'], 403, 'Only public repositories are supported.');
        $branch = rawurlencode($m['default_branch']);
        switch ($section) {
            case 'info':
                [$people,$link] = $this->fetch("$id/contributors?per_page=1&anon=1");
                $total = preg_match('/[?&]page=(\d+)>; rel="last"/', $link, $hits) ? (int) $hits[1] : count($people ?? []);
                $open = null;
                if ($m['has_issues'] ?? true) {
                    try {
                        [$result] = $this->fetch('search/issues?'.http_build_query(['q' => "repo:$id is:issue is:open", 'per_page' => 1]));
                        if (! ($result['incomplete_results'] ?? true)) {
                            $open = $result['total_count'];
                        }
                    } catch (HttpException $e) {
                        // Search has an independent rate limit. Keep the other indicators available.
                    }
                }

return array_merge(array_intersect_key($m, array_flip(explode(' ', 'full_name description homepage updated_at pushed_at archived size forks_count stargazers_count default_branch'))), ['contributors' => $total, 'issues' => $open]);
            case 'languages':return response()->json((object) $this->fetch("$id/languages")[0]);
            case 'tree':
                [$data] = $this->fetch("$id/git/trees/$branch?recursive=1");
                $list = array_slice($data['tree'], 0, 20000);

                return ['paths' => array_values(array_map(fn ($f) => $f['path'], array_filter($list, fn ($f) => $f['type'] === 'blob'))), 'partial' => $data['truncated'] || count($data['tree']) > 20000];
            case 'readme':
            case 'file':
                $path = 'readme';
                if ($section === 'file') {
                    $file = request()->validate(['path' => 'required|string|max:1024'])['path'];
                    abort_if(preg_match('~(^|/)\.{0,2}(/|$)|[\\\\\x00-\x1f]~', $file), 422, 'Invalid path.');
                    $path = 'contents/'.implode('/', array_map('rawurlencode', explode('/', $file)));
                }
                $result = $this->fetch("$id/$path", $section === 'readme');
                if (isset($result['missing'])) {
                    return ['exists' => false, 'text' => null];
                }
                $f = $result[0];
                $text = ($f['encoding'] ?? '') === 'base64' && $f['size'] <= 150000 ? base64_decode($f['content']) : null;

                return ['exists' => true, 'text' => $text !== null && mb_check_encoding($text, 'UTF-8') && ! str_contains($text, "\0") ? $text : null];
            case 'commits':
                request()->validate(['page' => 'integer|min:1|max:10000', 'from' => 'required|date_format:Y-m-d', 'to' => 'required|date_format:Y-m-d|after_or_equal:from']);
                $query = http_build_query(['per_page' => 100, 'page' => request('page', 1), 'since' => request('from').'T00:00:00Z', 'until' => request('to').'T23:59:59Z']);
                [$items,$link] = $this->fetch("$id/commits?$query");

                return ['more' => str_contains($link, 'rel="next"'), 'items' => array_map(fn ($x) => ['sha' => $x['sha'], 'author' => $x['author']['login'] ?? $x['commit']['author']['name'] ?? 'Unknown', 'date' => $x['commit']['committer']['date'], 'message' => mb_substr(explode("\n", $x['commit']['message'])[0], 0, 220)], $items)];
        }
        abort(404);
    }
}
