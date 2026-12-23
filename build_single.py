#!/usr/bin/env python3
# 把 index.html + styles.css + extra.css + js/*.js + assets/img/* 打包成一个可独立打开的单文件
import os, re, sys, base64, mimetypes

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)

html = open('index.html', encoding='utf-8').read()

css = open('styles.css', encoding='utf-8').read() + "\n\n/* ===== extra.css ===== */\n\n" + open('extra.css', encoding='utf-8').read()
link_re = re.compile(r'<link rel="stylesheet" href="styles\.css"[^>]*>\s*\n?<link rel="stylesheet" href="extra\.css"[^>]*>')
if not link_re.search(html):
    sys.exit('styles links not found')
html = link_re.sub(lambda m: '<style>\n' + css + '\n</style>', html, count=1)

js_files = ['js/i18n-hk.js', 'js/i18n-dict.js', 'js/i18n-dict2.js', 'js/i18n-quiz.js', 'js/i18n.js',
            'js/core.js', 'js/modules.js', 'js/modules2.js', 'js/modules3.js',
            'js/knowmore.js', 'js/story.js', 'js/vr.js', 'js/assistant.js', 'js/main.js']
tags = '\n'.join('<script src="%s"></script>' % f for f in js_files)
if tags not in html:
    sys.exit('script tags not found')
bundle = []
for f in js_files:
    src = open(f, encoding='utf-8').read()
    if '</script' in src:
        sys.exit('%s contains </script' % f)
    bundle.append('/* ===== %s ===== */\n%s' % (f, src))
html = html.replace(tags, '<script>\n' + '\n\n'.join(bundle) + '\n</script>')

# 图片/海报内联为 data URI；视频不塞 data URI ——
# Chrome 里 data: 视频既放不出来也点不了下载，改成 base64 → Blob URL。
VIDEO = 'assets/video/coral-spawn-web.mp4'
for m in sorted(set(re.findall(r'assets/(?:img|video)/[A-Za-z0-9._-]+', html))):
    if m.lower().endswith(('.mp4', '.webm', '.mov')):
        continue
    if not os.path.exists(m):
        sys.exit('missing image: %s' % m)
    mime = mimetypes.guess_type(m)[0] or 'image/jpeg'
    with open(m, 'rb') as f:
        uri = 'data:%s;base64,%s' % (mime, base64.b64encode(f.read()).decode('ascii'))
    html = html.replace(m, uri)

# 视频转 Blob：同一份数据既能播也能下载（download 属性对 data: 无效）
if not os.path.exists(VIDEO):
    sys.exit('missing video: %s' % VIDEO)
b64 = base64.b64encode(open(VIDEO, 'rb').read()).decode('ascii')
prelude = (
    '<script>window.SPAWN_VIDEO_SRC=(function(){var b="' + b64 + '";try{'
    'var s=atob(b),n=s.length,a=new Uint8Array(n);'
    'for(var i=0;i<n;i++)a[i]=s.charCodeAt(i);'
    'return URL.createObjectURL(new Blob([a],{type:"video/mp4"}));'
    '}catch(e){return "";}})();</script>\n'
)
marker = '<script>\n/* ===== js/i18n-hk.js ===== */'
if marker not in html:
    sys.exit('bundle marker not found')
html = html.replace(marker, prelude + marker, 1)

out = 'coral-lab-最终版.html'
open(out, 'w', encoding='utf-8').write(html)
print('written', out, round(os.path.getsize(out) / 1024), 'KB')

for parent in ['../珊瑚礁产卵实验室-2.0.html']:
    open(parent, 'w', encoding='utf-8').write(html)
    print('copied to', os.path.normpath(parent))
