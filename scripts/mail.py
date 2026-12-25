import imaplib,email,os,uuid,datetime
from email.header import decode_header,make_header
from supabase import create_client
db=create_client(os.environ['SUPABASE_URL'],os.environ['SUPABASE_SERVICE_KEY'])
box=imaplib.IMAP4_SSL('imap.ukr.net',993);box.login(os.environ['MAIL_USER'],os.environ['MAIL_PASS']);box.select('INBOX',readonly=True)
since=datetime.date.today()-datetime.timedelta(days=3)
for n in box.search(None,f'(SINCE {since:%d-%b-%Y})')[1][0].split():
    raw=box.fetch(n,'(RFC822)')[1][0][1];m=email.message_from_bytes(raw)
    mid=m['Message-ID'] or str(uuid.uuid5(uuid.NAMESPACE_URL,str(m['Date'])+str(m['Subject'])))
    old=db.table('documents').select('id,reg_no').eq('message_id',mid).execute().data
    if old: continue
    h=lambda k:str(make_header(decode_header(m[k] or '')))
    text='\n'.join(p.get_payload(decode=True).decode(p.get_content_charset() or 'utf-8','replace') for p in m.walk() if p.get_content_type()=='text/plain' and not p.get_filename())
    path=f'{uuid.uuid4()}.eml';db.storage.from_('files').upload(path,raw,{'content-type':'message/rfc822'})
    att=[]
    for p in m.walk():
        if p.get_filename() and p.get_payload(decode=True):
            q=f"{uuid.uuid4()}.{str(make_header(decode_header(p.get_filename()))).split('.')[-1][:5].lower()}"
            if not q.isascii(): q=f'{uuid.uuid4()}.bin'
            db.storage.from_('files').upload(q,p.get_payload(decode=True));att.append(q)
    d=db.table('documents').insert({'kind':'in','title':h('Subject') or 'Без теми','correspondent':h('From'),'body':text,'message_id':mid,'file':path,'attachments':att,'author':None}).execute().data[0]
