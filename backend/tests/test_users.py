import pytest


@pytest.mark.asyncio
async def test_list_users_unauthenticated(client):
    res = await client.get("/api/v1/users")
    assert res.status_code == 401


@pytest.mark.asyncio
async def test_create_user_unauthenticated(client):
    res = await client.post("/api/v1/users", json={
        "displayName": "New",
        "username": "newuser",
        "password": "Test1234!",
        "role": "viewer",
    })
    assert res.status_code == 401