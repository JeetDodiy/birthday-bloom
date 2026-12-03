import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { useSoundManager } from "@/components/birthday/SoundManager";

vi.mock("@/config/birthday", () => ({
    AUDIO_ASSETS: {
        bgmUrl: "/sounds/birthday-song.mp3",
        bgmStartAt: 20,
        soundEffectsEnabled: true,
    },
}));

const audioInstances: MockAudio[] = [];

class MockAudio extends EventTarget {
    volume = 1;
    loop = false;
    preload = "";
    currentTime = 0;
    duration = Number.NaN;
    play = vi.fn().mockResolvedValue(undefined);
    pause = vi.fn();

    constructor(public src: string) {
        super();
        audioInstances.push(this);
    }
}

afterEach(() => {
    audioInstances.length = 0;
    vi.unstubAllGlobals();
});

describe("background music start offset", () => {
    it("seeks to the configured offset after metadata loads and loops from that offset", () => {
        vi.stubGlobal("Audio", MockAudio);
        let soundManager: ReturnType<typeof useSoundManager> | undefined;
        const SoundHarness = () => {
            soundManager = useSoundManager();
            return null;
        };

        render(React.createElement(SoundHarness));
        soundManager?.startMusic();

        const audio = audioInstances[0];
        expect(audio.src).toBe("/sounds/birthday-song.mp3");
        expect(audio.loop).toBe(false);
        expect(audio.currentTime).toBe(0);

        audio.duration = 180;
        audio.dispatchEvent(new Event("loadedmetadata"));
        expect(audio.currentTime).toBe(20);

        audio.currentTime = audio.duration;
        audio.dispatchEvent(new Event("ended"));
        expect(audio.currentTime).toBe(20);
        expect(audio.play).toHaveBeenCalledTimes(2);

        soundManager?.pauseBgMusic();
        expect(audio.pause).toHaveBeenCalledOnce();
        soundManager?.resumeBgMusic();
        expect(audio.play).toHaveBeenCalledTimes(3);
    });
});
