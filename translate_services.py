# -*- coding: utf-8 -*-
"""
Automated Persian translation for fa/service.html
Translates remaining Services 03-07 English content to Persian
"""

import re
import codecs

# Read the file
with codecs.open('fa/service.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Translation mappings for Services 03-07
translations = {
    # Service 03
    r'<span class="w-1\.5 h-1\.5 rounded-full bg-brass mt-2 shrink-0"></span>\s*<span class="">Lighting strategy and fixture curation</span>':
        '<span class="w-1.5 h-1.5 rounded-full bg-brass mt-2 shrink-0"></span>\n<span class="">استراتژی نورپردازی و انتخاب چراغ</span>',
    
    r'<span class="">Wall finish and mineral material samples</span>':
        '<span class="">نمونه‌های پوشش دیوار و مواد معدنی</span>',
    
    r'<span class="">Plant and botanical styling guidance</span>':
        '<span class="">راهنمای استایل گیاهان و نباتات</span>',
    
    r'<span class="">Visual 3D render of proposed design</span>':
        '<span class="">رندر بصری سه‌بعدی از طراحی پیشنهادی</span>',
    
    r'<span class="">Comprehensive implementation dossier</span>':
        '<span class="">پرونده اجرای جامع</span>',
    
    # Service 04
    r'Edition 04 · Full-Scale Orchestration':
        'نسخه ۰۴ · هماهنگ‌سازی تمام‌عیار',
    
    r'Complete Room':
        'اتاق کامل',
    
    r'Full interior architecture for a single room with deep functional and aesthetic refinement\.':
        'معماری داخلی کامل برای یک اتاق با ظرافت کاربردی و زیبایی‌شناختی عمیق.',
    
    # Service 05
    r'Edition 05 · Multi-Room Orchestration':
        'نسخه ۰۵ · هماهنگ‌سازی چند اتاقه',
    
    r'Whole Home':
        'کل خانه',
    
    # Service 06
    r'Edition 06 · Design \+ Purchase Management':
        'نسخه ۰۶ · طراحی + مدیریت خرید',
    
    r'Design & Shop':
        'طراحی و خرید',
    
    # Service 07
    r'Edition 07 · Turnkey Atelier':
        'نسخه ۰۷ · استودیو کلید در دست',
    
    r'Signature Home':
        'خانه امضاء',
    
    # Common phrases
    r'What is Included':
        'موارد شامل شده',
    
    r'What is NOT Included':
        'مواردی که شامل نمی‌شود',
    
    r'REQUEST A CONSULTATION':
        'درخواست مشاوره',
    
    r'Deliverables':
        'مورد قابل تحویل',
}

# Apply translations
for eng_pattern, persian_text in translations.items():
    content = re.sub(eng_pattern, persian_text, content, flags=re.MULTILINE | re.DOTALL)

# Write back
with codecs.open('fa/service.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("Translation applied successfully")
