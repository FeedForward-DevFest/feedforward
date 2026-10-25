"""Source candidates and limited live previews from verified official RSS feeds."""
from fastapi import APIRouter, Response
from app.models.contracts import SourceCatalogResponse, SourcePreviewResponse
from app.services.discovery import catalog, preview_sources

router = APIRouter()

@router.get('/api/source-catalog', response_model=SourceCatalogResponse, tags=['discovery'])
def source_catalog(response: Response):
    response.headers['Cache-Control'] = 'public, max-age=900'
    items = catalog()
    return SourceCatalogResponse(items=items, total=len(items))

@router.get('/api/source-previews', response_model=SourcePreviewResponse, tags=['discovery'])
async def source_previews(response: Response):
    response.headers['Cache-Control'] = 'public, max-age=300'
    return await preview_sources()
