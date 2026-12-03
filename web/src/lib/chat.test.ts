import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, chatErrorMessage, postChat } from "./api";
import { canSend, splitAnswer, toHistory, type ChatMessage } from "./chat";

describe("챗봇 계산", () => {
  it("오류 안내는 빼고 최근 10개만 보낸다", () => {
    const msgs: ChatMessage[] = Array.from({ length: 12 }, (_, i) => ({ role: i % 2 ? "model" : "user", text: `말${i}` }));
    msgs.push({ role: "model", text: "서버에 연결할 수 없어요", error: true });
    const h = toHistory(msgs);
    expect(h).toHaveLength(10);
    expect(h[0].text).toBe("말2");
    expect(h.some((t) => t.text.includes("연결"))).toBe(false);
    expect(h[0]).not.toHaveProperty("sources");
  });

  it("긴 답은 1000자로 잘라 보낸다", () => {
    expect(toHistory([{ role: "model", text: "가".repeat(1500) }])[0].text).toHaveLength(1000);
  });

  it("빈 글·300자 초과·기다리는 중에는 못 보낸다", () => {
    expect(canSend("  ", false)).toBe(false);
    expect(canSend("가".repeat(301), false)).toBe(false);
    expect(canSend("안녕", true)).toBe(false);
    expect(canSend(" 안녕 ", false)).toBe(true);
  });

  it("'- ' 줄은 목록으로 나눈다", () => {
    expect(splitAnswer("추천해요.\n- 만장굴\n* 아쿠아플라넷\n\n끝")).toEqual([
      { bullet: false, text: "추천해요." },
      { bullet: true, text: "만장굴" },
      { bullet: true, text: "아쿠아플라넷" },
      { bullet: false, text: "끝" },
    ]);
  });
});

describe("postChat", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("질문과 앞선 대화를 보내고 답을 받는다", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ answer: "네", sources: [] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const reply = await postChat("안녕", [{ role: "user", text: "a" }]);
    expect(reply.answer).toBe("네");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/chat$/);
    expect(JSON.parse(init.body)).toEqual({ message: "안녕", history: [{ role: "user", text: "a" }] });
  });

  it("서버가 꺼져 있으면 status 0, 키가 없으면 503 안내", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(postChat("a", [])).rejects.toMatchObject({ status: 0 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 503 })));
    const err = await postChat("a", []).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe(chatErrorMessage(503));
  });
});
