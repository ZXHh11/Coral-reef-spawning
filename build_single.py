#!/usr/bin/env python3
# 把 index.html + styles.css + extra.css + js/*.js 打包成一个可独立打开的单文件
import os, re, sys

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
            'js/knowmore.js', 'js/assistant.js', 'js/main.js']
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

out = 'coral-lab-最终版.html'
open(out, 'w', encoding='utf-8').write(html)
print('written', out, round(os.path.getsize(out) / 1024), 'KB')

parent = os.path.join('..', '珊瑚礁产卵实验室-单文件版.html')
open(parent, 'w', encoding='utf-8').write(html)
print('copied to', os.path.normpath(parent))
