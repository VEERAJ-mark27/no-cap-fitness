from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.knowledge_resource import KnowledgeResource
from app.schemas.knowledge_resource import (
    KnowledgeResourceCreate,
    KnowledgeResourceUpdate,
    KnowledgeResourceResponse,
)

router = APIRouter(
    prefix="/knowledge",
    tags=["Knowledge Library"]
)


@router.post(
    "/",
    response_model=KnowledgeResourceResponse,
    status_code=status.HTTP_201_CREATED
)
def create_resource(
    resource_data: KnowledgeResourceCreate,
    db: Session = Depends(get_db)
):
    resource = KnowledgeResource(**resource_data.model_dump())

    db.add(resource)
    db.commit()
    db.refresh(resource)

    return resource


@router.get("/", response_model=list[KnowledgeResourceResponse])
def get_resources(db: Session = Depends(get_db)):
    return (
        db.query(KnowledgeResource)
        .order_by(KnowledgeResource.created_at.desc())
        .all()
    )


@router.get("/{resource_id}", response_model=KnowledgeResourceResponse)
def get_resource(
    resource_id: int,
    db: Session = Depends(get_db)
):
    resource = db.query(KnowledgeResource).filter(
        KnowledgeResource.id == resource_id
    ).first()

    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    return resource


@router.put("/{resource_id}", response_model=KnowledgeResourceResponse)
def update_resource(
    resource_id: int,
    resource_data: KnowledgeResourceUpdate,
    db: Session = Depends(get_db)
):
    resource = db.query(KnowledgeResource).filter(
        KnowledgeResource.id == resource_id
    ).first()

    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    updates = resource_data.model_dump(exclude_unset=True)

    for field in ("title", "url", "category"):
        if field in updates and updates[field] is None:
            raise HTTPException(
                status_code=422,
                detail=f"{field} cannot be null"
            )

    for key, value in updates.items():
        setattr(resource, key, value)

    db.commit()
    db.refresh(resource)

    return resource


@router.delete("/{resource_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resource(
    resource_id: int,
    db: Session = Depends(get_db)
):
    resource = db.query(KnowledgeResource).filter(
        KnowledgeResource.id == resource_id
    ).first()

    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    db.delete(resource)
    db.commit()
