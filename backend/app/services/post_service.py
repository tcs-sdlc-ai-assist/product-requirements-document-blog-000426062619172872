from fastapi import HTTPException

from app.repositories.post_repository import PostRepository
from app.repositories.user_repository import UserRepository


class PostService:
    def __init__(self, db):
        self.post_repo = PostRepository(db)
        self.user_repo = UserRepository(db)

    async def list_posts(self, limit: int = 0) -> list[dict]:
        posts = await self.post_repo.find_all(limit=limit)
        return [
            {
                "id": str(p.pop("_id")),
                "title": p["title"],
                "content": p["content"],
                "authorId": str(p["authorId"]),
                "authorName": p["authorName"],
                "createdAt": p["createdAt"].isoformat(),
                "updatedAt": p["updatedAt"].isoformat(),
            }
            for p in posts
        ]

    async def get_post(self, post_id: str) -> dict:
        post = await self.post_repo.find_by_id(post_id)
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        return {
            "id": str(post.pop("_id")),
            "title": post["title"],
            "content": post["content"],
            "authorId": str(post["authorId"]),
            "authorName": post["authorName"],
            "createdAt": post["createdAt"].isoformat(),
            "updatedAt": post["updatedAt"].isoformat(),
        }

    async def create_post(self, data, current_user: dict) -> dict:
        post_doc = {
            "title": data.title,
            "content": data.content,
            "authorId": current_user["id"],
            "authorName": current_user["displayName"],
        }
        created = await self.post_repo.create(post_doc)
        return {
            "id": str(created["_id"]),
            "title": created["title"],
            "content": created["content"],
            "authorId": str(created["authorId"]),
            "authorName": created["authorName"],
            "createdAt": created["createdAt"].isoformat(),
            "updatedAt": created["updatedAt"].isoformat(),
        }

    async def update_post(self, post_id: str, data, current_user: dict) -> dict:
        post = await self.post_repo.find_by_id(post_id)
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")

        if current_user["role"] != "admin" and str(post["authorId"]) != current_user["id"]:
            raise HTTPException(status_code=403, detail="You can only edit your own posts")

        updated = await self.post_repo.update(post_id, {"title": data.title, "content": data.content})
        if not updated:
            raise HTTPException(status_code=404, detail="Post not found")

        return {
            "id": str(updated["_id"]),
            "title": updated["title"],
            "content": updated["content"],
            "authorId": str(updated["authorId"]),
            "authorName": updated["authorName"],
            "createdAt": updated["createdAt"].isoformat(),
            "updatedAt": updated["updatedAt"].isoformat(),
        }

    async def delete_post(self, post_id: str, current_user: dict) -> dict:
        post = await self.post_repo.find_by_id(post_id)
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")

        if current_user["role"] != "admin" and str(post["authorId"]) != current_user["id"]:
            raise HTTPException(status_code=403, detail="You can only delete your own posts")

        await self.post_repo.delete(post_id)
        return {"message": "Post deleted successfully"}

    async def get_stats(self) -> dict:
        total_posts = await self.post_repo.count_all()
        total_users = await self.user_repo.count_all()
        total_admins = await self.user_repo.count_by_role("admin")
        total_viewers = await self.user_repo.count_by_role("viewer")
        return {
            "totalPosts": total_posts,
            "totalUsers": total_users,
            "totalAdmins": total_admins,
            "totalViewers": total_viewers,
        }