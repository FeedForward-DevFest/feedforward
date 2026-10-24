import pymupdf
from fastapi.testclient import TestClient
from app.main import app
from app.api.ingestion import jobs, documents

def test_upload_ownership_dedup_and_validation():
    jobs.clear(); documents.clear()
    headers = {'Origin': 'https://testserver'}
    with TestClient(app, base_url='https://testserver') as client:
        assert client.post('/api/session', headers=headers).status_code == 200
        with pymupdf.open() as pdf:
            pdf.new_page().insert_text((72, 72), 'A research paper with extractable text.')
            data = pdf.tobytes()
        response = client.post('/api/documents/upload', headers=headers, files={'file': ('paper.pdf', data, 'application/pdf')})
        assert response.status_code == 202, response.text
        key = response.json()['job_id']
        job = client.get('/api/jobs/'+key).json()
        assert job['state'] == 'succeeded', job
        result = '/api/documents/'+job['result_id']
        assert client.get(result).json()['sections'][0]['text'].startswith('A research')
        assert client.post('/api/documents/upload', headers=headers, files={'file': ('other.pdf', data, 'application/pdf')}).json()['job_id'] == key
        assert client.post('/api/documents/upload', headers=headers, files={'file': ('bad.pdf', b'bad', 'application/pdf')}).status_code == 415
        assert client.post('/api/documents/upload', files={'file': ('paper.pdf', data, 'application/pdf')}).status_code == 403
        client.cookies.clear()
        assert client.get(result).status_code == 404
        assert client.get('/api/jobs/'+key).status_code == 404
        client.post('/api/session', headers=headers)
        assert client.get(result).status_code == 404

def test_empty_pdf_and_search():
    from app.ingestion.pdf import normalize_pdf
    import pytest
    with pymupdf.open() as pdf:
        pdf.new_page()
        with pytest.raises(ValueError, match='scanned_or_empty'):
            normalize_pdf(pdf.tobytes())
    with TestClient(app) as client:
        assert client.get('/api/topics/search?q=attention').status_code == 200
        assert client.get('/api/topics/search?q=%20%20').status_code == 422
