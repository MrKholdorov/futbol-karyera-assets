import json,sys,base64,subprocess,re
def say(text,style,voice,out,model="gemini-3.8-flash-tts"):
    b={"model":model,"input":[{"type":"user_input","content":[{"type":"text","text":text,"annotations":[{"type":"speech_metadata","style":style}]}]}],"response_format":{"type":"audio"},"generation_config":{"speech_config":[{"voice":voice}]}}
    r=subprocess.run(['curl','-sS','-m','290','-w','\n%{http_code}','-H','Content-Type: application/json','-d','@-','https://generativelanguage.googleapis.com/v1beta/interactions'],input=json.dumps(b),capture_output=True,text=True)
    t,_,c=r.stdout.rpartition('\n')
    if c!='200':return c,(t or r.stderr)[:900]
    j=json.loads(t);best=[]
    def w(o):
        if isinstance(o,dict):
            if isinstance(o.get('data'),str) and len(o['data'])>1000:best.append(o)
            for v in o.values():w(v)
        elif isinstance(o,list):[w(v) for v in o]
    w(j)
    if not best:return 'no-audio',t[:600]
    d=b''.join(base64.b64decode(x['data']) for x in best);open(out,'wb').write(d);return c,len(d),best[0].get('mime_type'),j.get('usage')
if __name__=='__main__':print(say(*sys.argv[1:5]))
