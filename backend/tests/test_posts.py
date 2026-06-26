import pytest


@pytest.mark.asyncio
async def test_list_posts_unauthenticated(client):
    res = await client.get("/api/v1/posts")
    assert res.status_code == 200
    assert isinstance(res.json(), list)


@pytest.mark.asyncio
async def test_create_post_unauthenticated(client):
    res = await client.post("/api/v1/posts", json={
        "title": "Test",
        "content": "Test content",
    })
    assert res.status_code == 401