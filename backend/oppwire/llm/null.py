from __future__ import annotations

from ..schemas import ClassificationOut
from .base import PostView, ProviderStatus, UserPrefs


class NullProvider:
    name = "off"

    async def classify_batch(self, posts: list[PostView], prefs: UserPrefs) -> list[ClassificationOut]:
        return []

    async def health(self) -> ProviderStatus:
        return ProviderStatus(provider=self.name, ok=True, message="AI classification is off. The built-in classifier is used.")
