import json
import platform
from pathlib import Path
from fastapi import APIRouter

router = APIRouter()

@router.get('/diagnostico')
def diagnostico():
    host = platform.system()
    mode = 'Prévia de desenvolvimento' if host != 'FreeBSD' else (
        'Sistema instalado' if Path('/etc/saci-desktop').is_file() else 'Mídia de instalação')
    try:
        edition = json.loads(Path('/paje/edicao.json').read_text())
        profile = {k:edition.get(k) for k in ('versao','perfil','arquitetura','boot')}
    except (OSError, ValueError, AttributeError):
        profile = None
    return {'ambiente':mode,'sistema':host,'release':platform.release(),'edicao':profile}
