"""Create a portable game and a drop-in cartridge from a prepared assignment."""
from pathlib import Path
from shutil import copytree,copy2,which
from subprocess import run
from tempfile import TemporaryDirectory
from hashlib import sha256
from zipfile import ZipFile,ZIP_DEFLATED
import json,sys,os

root=Path(__file__).resolve().parents[1]
ref=root/'assets/reference/source'
src=root/'project'
def check(ok,msg):
    if not ok: raise SystemExit(msg)
def digest(p): return sha256(p.read_bytes()).digest()
def collect(d):
    for p in sorted(d.rglob('*')):
        if p.is_symlink() or (hasattr(p,'is_junction') and p.is_junction()):
            raise SystemExit('No links in release inputs: '+str(p))
        check(p.resolve().is_relative_to(d.resolve()),str(p))
        if p.is_file():
            rel=p.relative_to(d)
            check(not any(n in ('.git','.ssh','node_modules','.cache','__pycache__','.DS_Store') or n.startswith('.env') or n.endswith(('.pem','.key','.pfx')) for n in rel.parts),'Remove local file: '+str(p))
            yield rel
def copy(src,dst):
    check(not src.is_symlink() and not (hasattr(src,'is_junction') and src.is_junction()),str(src))
    if src.is_file():
        dst.parent.mkdir(parents=True,exist_ok=True)
        copy2(src,dst)
    else:
        dst.mkdir(parents=True,exist_ok=True)
        for rel in collect(src): copy(src/rel,dst/rel)
def pack(d,to):
    with ZipFile(to,'x',compression=ZIP_DEFLATED,compresslevel=6) as z:
        for f in collect(d): z.write(d/f,f.as_posix())
    with ZipFile(to) as z: check(z.testzip() is None,'Failed archive check')
def main():
    node=which('node')
    npm=which('npm.cmd' if os.name=='nt' else 'npm')
    check(node and npm,'Install Node 24 with npm.')
    run([node,'scripts/verify.mjs'],cwd=root,check=True)
    check(src.is_dir() and (root/'assignment.json').is_file(),'Use prepare.mjs and workspace.mjs before packaging.')
    check(not src.is_symlink() and src.resolve().parent==root,'Use the private project folder.')
    run([node,'scripts/review.mjs','verify'],cwd=root,check=True)
    release=root/(sys.argv[1] if len(sys.argv)>1 else 'release')
    check(release.parent==root and not release.exists() and not release.with_suffix('.zip').exists() and release.suffix=='','Choose a new simple release folder name, e.g. release-2.')
    assigned=json.loads((root/'assignment.json').read_text(encoding='utf-8'))
    check(json.loads((src/'title.json').read_text(encoding='utf-8'))=={'title':assigned['title']},'The assigned title changed.')
    for item in ('engine','vendor','assets','index.html','table.css','LICENSE','build.mjs','serve.mjs','configure.mjs','package-lock.json','test/agency-model.mjs'):
        a,b=ref/item,src/item
        if a.is_file(): check(digest(a)==digest(b),'Shared file changed: '+item)
        else:
            paths=list(collect(a))
            check(paths==list(collect(b)) and all(digest(a/k)==digest(b/k) for k in paths),'Shared files changed: '+item)
    check(digest(src/'test/contract.mjs')==digest(root/'scripts/contract.mjs'),'Contract check changed.')
    check((root/'HANDOFF.md').is_file(),'Write HANDOFF.md before packaging.')
    for kind in ['design','rules','evidence']:
        check(any(collect(root/kind)),'Missing '+kind+' files.')
    with TemporaryDirectory(prefix='pinball-',dir=root) as temp:
        work=Path(temp)
        out=work/'result'
        source=out/'source'
        for name in ('engine','vendor','assets','index.html','table.css','LICENSE','build.mjs','serve.mjs','configure.mjs','package-lock.json','package.json','title.json','README.md','test','cartridge'):
            copy(src/name,source/name)
        build=work/'build'
        copytree(source,build)
        run([npm,'ci','--no-fund','--no-audit'],cwd=build,check=True)
        run([node,'build.mjs'],cwd=build,check=True)
        run([node,'test/contract.mjs'],cwd=build,check=True)
        run([npm,'test'],cwd=build,check=True)
        run([node,'configure.mjs','main'],cwd=build,check=True)
        # Rebuild from copied source and match the exact runtime/cartridge that was captured.
        run([node,'scripts/review.mjs','verify',str(build/'dist')],cwd=root,check=True)
        game=out/'game'
        copy(build/'dist',game)
        pack(source,game/'source.zip')
        copy(game/'cartridges/main',out/'cartridge')
        pack(out/'cartridge',out/'cartridge.zip')
        for name in ('design','rules','evidence','HANDOFF.md'): copy(root/name,out/name)
        copy(root/'reviews',out/'reviews')
        copy(root/'artwork.json',out/'artwork.json')
        run([node,'scripts/review.mjs','verify',str(game)],cwd=root,check=True)
        pack(out,work/'portable.zip')
        out.rename(release)
        (work/'portable.zip').rename(release.with_suffix('.zip'))
    print('Verified',release.with_suffix('.zip'))
    print('Preview with node scripts/serve.mjs '+release.name+'/game')
if __name__=='__main__': main()
