import re
import json
import os
import sys
from html.parser import HTMLParser

sys.stdout.reconfigure(encoding='utf-8')

class WordPressCommentParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.comments = []
        self.comment_stack = []
        self.current_field = None
        self.current_text = []
        self.div_depth_in_content = 0
        self.in_content = False

    def handle_starttag(self, tag, attrs):
        attrs_dict = dict(attrs)
        
        # 1. Check for comment LI
        if tag == 'li' and 'id' in attrs_dict and attrs_dict['id'].startswith('comment-'):
            comment_id = attrs_dict['id'].replace('comment-', '')
            # Create comment object
            comment_obj = {
                'id': comment_id,
                'author': '',
                'date': '',
                'datetime': attrs_dict.get('datetime', ''),
                'comment': '',
                'replies': [],
                'rating': None,
                'source': 'old_site',
                'status': 'approved',
                'featured': False
            }
            
            # Parent-child relation
            if self.comment_stack:
                # Top of stack is parent
                self.comment_stack[-1]['replies'].append(comment_obj)
            else:
                self.comments.append(comment_obj)
                
            self.comment_stack.append(comment_obj)
            
        # 2. Check for author name in <b class="fn">
        elif tag == 'b' and attrs_dict.get('class') == 'fn':
            if self.comment_stack:
                self.current_field = 'author'
                self.current_text = []
                
        # 3. Check for time tag for date
        elif tag == 'time' and self.comment_stack:
            self.comment_stack[-1]['datetime'] = attrs_dict.get('datetime', '')
            self.current_field = 'date'
            self.current_text = []
            
        # 4. Check for comment content div
        elif tag == 'div' and 'comment-content' in attrs_dict.get('class', ''):
            if self.comment_stack:
                self.in_content = True
                self.div_depth_in_content = 1
                self.current_field = 'comment'
                self.current_text = []
        
        elif tag == 'div' and self.in_content:
            self.div_depth_in_content += 1

    def handle_endtag(self, tag):
        if tag == 'li' and self.comment_stack:
            # We finished a comment block
            self.comment_stack.pop()
            
        elif tag == 'b' and self.current_field == 'author':
            if self.comment_stack:
                self.comment_stack[-1]['author'] = "".join(self.current_text).strip()
            self.current_field = None
            self.current_text = []
            
        elif tag == 'time' and self.current_field == 'date':
            if self.comment_stack:
                self.comment_stack[-1]['date'] = "".join(self.current_text).strip()
            self.current_field = None
            self.current_text = []
            
        elif tag == 'div' and self.in_content:
            self.div_depth_in_content -= 1
            if self.div_depth_in_content == 0:
                self.in_content = False
                if self.comment_stack:
                    # Clean up comment text: strip, fix spacing
                    raw_text = "".join(self.current_text)
                    cleaned_text = re.sub(r'\s+', ' ', raw_text).strip()
                    self.comment_stack[-1]['comment'] = cleaned_text
                self.current_field = None
                self.current_text = []

    def handle_data(self, data):
        if self.current_field:
            self.current_text.append(data)


# ── Run the parser ────────────────────────────────────────────────────────────

CONTENT_PATH = r'C:\Users\alpay\.gemini\antigravity\brain\622bcaf4-c2d9-4c4e-ac0d-490f1f34e979\.system_generated\steps\2439\content.md'
with open(CONTENT_PATH, encoding='utf-8') as f:
    raw = f.read()

# We only want the HTML part
html_start = raw.find('<!DOCTYPE html>')
if html_start != -1:
    html = raw[html_start:]
else:
    html = raw

parser = WordPressCommentParser()
parser.feed(html)

print(f"Parsed {len(parser.comments)} top-level comments.")

# Format dates to be just Month Year (e.g. "Ocak 2019" or "Ağustos 2023")
months_tr = {
    '01': 'Ocak', '02': 'Şubat', '03': 'Mart', '04': 'Nisan', '05': 'Mayıs', '06': 'Haziran',
    '07': 'Temmuz', '08': 'Ağustos', '09': 'Eylül', '10': 'Ekim', '11': 'Kasım', '12': 'Aralık'
}

def format_date(dt_str, raw_date):
    if dt_str:
        # datetime is e.g. 2019-01-22T22:18:07+03:00
        match = re.match(r'(\d{4})-(\d{2})-(\d{2})', dt_str)
        if match:
            year, month_num, day = match.groups()
            month_name = months_tr.get(month_num, '')
            return f"{month_name} {year}"
    if raw_date:
        # e.g. "22 Ocak 2019, 22:18" -> extract "Ocak 2019"
        match = re.search(r'([a-zA-ZğüşıöçĞÜŞİÖÇ]+)\s+(\d{4})', raw_date)
        if match:
            return f"{match.group(1)} {match.group(2)}"
    return raw_date

# Process and filter out trackbacks/pings, and format comments
filtered_comments = []
for c in parser.comments:
    # Basic check for empty or spam comments
    if not c['author'] or not c['comment']:
        continue
    # Author skip rule for pingbacks/trackbacks
    if c['author'].lower() in ['pingback', 'trackback']:
        continue
        
    # Format date
    c['date'] = format_date(c['datetime'], c['date'])
    
    # Process replies
    processed_replies = []
    for r in c['replies']:
        if not r['author'] or not r['comment']:
            continue
        r['date'] = format_date(r['datetime'], r['date'])
        
        author_name = "Emine Özkaya Daloğlu (Sanatçı)" if r['author'].lower() == "rhapsodos" else r['author']
        # Clean reply (remove fields not needed or simplify)
        clean_r = {
            'author': author_name,
            'text': r['comment'],
            'date': r['date'],
            'source': 'old_site'
        }
        processed_replies.append(clean_r)
        
    # Simplify comment object
    clean_c = {
        'author': c['author'],
        'comment': c['comment'],
        'date': c['date'],
        'rating': c['rating'],
        'source': 'old_site',
        'status': 'approved',
        'featured': c['featured'],
        'replies': processed_replies
    }
    filtered_comments.append(clean_c)

print(f"Filtered to {len(filtered_comments)} valid comments.")

# Print comments with replies for verification
for i, c in enumerate(filtered_comments, 1):
    print(f"[{i}] {c['author']} ({c['date']})")
    print(f"    Comment: {c['comment'][:100]}...")
    for j, r in enumerate(c['replies'], 1):
        print(f"    ↳ Reply [{j}] by {r['author']} ({r['date']}): {r['text'][:80]}...")

OUT = r'C:\Users\alpay\Desktop\WORKS\Web-Sites\rhapsodos-next\scripts\old_site_reviews_full.json'
with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(filtered_comments, f, ensure_ascii=False, indent=2)
print(f"Saved to {OUT}")
