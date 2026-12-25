#!/usr/bin/env python3
"""Kommentare auf dem eigenen TikTok-Kanal lesen und beantworten (Buffer Engagement API).

  python3 comments.py liste                     unbeantwortete Kommentare als JSON
  python3 comments.py antworten ID "Text"       eine Antwort senden

Den Schluessel setzt der Netzwerk-Proxy der Umgebung ein. Er steht nie hier und nie im Repo.
Arbeitet ausschliesslich im Kanal aus config.json.
"""
import json
import re
import sys
from pathlib import Path

ORG = "6b2acc4af449ab8239edfb21"
CONFIG = json.loads((Path(__file__).parent / "config.json").read_text())
CHANNEL = CONFIG["tiktok"]["channel_id"]
MAX = 150  # laengste Antwort in Zeichen

INBOX = """query($org: OrganizationId!, $ch: [ChannelId!], $after: String) {
  engagementInboxByChannelIds(first: 50, after: $after, input: {organizationId: $org, channelIds: $ch,
    engagementType: comment, filters: {status: unreplied}}) {
    edges { node { __typename id text publishedAt channelId isOwnEngagement parentId author { username }
      ... on Comment { postId } } }
    pageInfo { hasNextPage endCursor } } }"""
REPLY = """mutation($id: EngagementId!, $text: String!) {
  replyToEngagement(input: {engagementId: $id, engagementType: comment, text: $text}) {
    __typename
    ... on ReplyToEngagementSuccess { engagement { id status } usageLimit { used limit } }
    ... on MutationError { message } } }"""


def call(query, variables):
    import requests
    r = requests.post("https://api.buffer.com", json={"query": query, "variables": variables}, timeout=30)
    if r.status_code == 401:
        sys.exit("Buffer lehnt ab (401): Der API-Schluessel fuer api.buffer.com fehlt in der Umgebung oder ist ungueltig.")
    if r.status_code == 429:
        sys.exit(f"Limit erreicht, Pause von {r.headers.get('Retry-After', '?')} Sekunden noetig. Nicht sofort wiederholen.")
    data = r.json()
    if data.get("errors"):
        sys.exit("Buffer meldet: " + "; ".join(e.get("message", "?") for e in data["errors"]))
    return data["data"]


def inbox():
    rows, after = [], None
    for _ in range(4):
        page = call(INBOX, {"org": ORG, "ch": [CHANNEL], "after": after})["engagementInboxByChannelIds"]
        rows += [e["node"] for e in page["edges"]]
        after = page["pageInfo"]["endCursor"]
        if not page["pageInfo"]["hasNextPage"]:
            break
    return [n for n in rows if n["channelId"] == CHANNEL and not n["isOwnEngagement"]]


def problem(text):
    """Grund, warum dieser Text nicht als Antwort rausgehen darf, sonst None."""
    if not text.strip():
        return "leer"
    if len(text) > MAX:
        return f"laenger als {MAX} Zeichen"
    if re.search(r"https?://|www\.|\b\w+\.(com|gg|net|io|tv)\b", text, re.I):
        return "enthaelt einen Link"
    if "@" in text:
        return "markiert jemanden"
    return None


def main():
    if sys.argv[1:2] == ["liste"]:
        print(json.dumps(inbox(), ensure_ascii=False, indent=1))
    elif sys.argv[1:2] == ["antworten"] and len(sys.argv) == 4:
        cid, text = sys.argv[2:]
        if problem(text):
            sys.exit("Nicht gesendet: " + problem(text))
        if cid not in {n["id"] for n in inbox()}:
            sys.exit("Nicht gesendet: kein offener Kommentar im eigenen Kanal mit dieser ID.")
        print(json.dumps(call(REPLY, {"id": cid, "text": text})["replyToEngagement"], ensure_ascii=False))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
