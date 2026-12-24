import React from "react";
import moxios from "moxios";
import sinon from "sinon";
import {render} from "../../test-utils/render";
import MediaPlayer from "../../app/Entry/MediaPlayer";
import {act} from "react-dom/test-utils";

describe("MediaPlayer", ()=>{
    beforeEach(()=>moxios.install());
    afterEach(()=>moxios.uninstall());

    it("should invoke the onProxyNotFound callback if loading returns a 404", async ()=>{
        const mockProxyNotFound = sinon.spy();
        const mockError = sinon.spy();

        render(
            <MediaPlayer entryId="abcdefg"
                         playableType="VIDEO"
                         autoPlay={false}
                         onError={mockError}
                         onProxyNotFound={mockProxyNotFound}/>
        );

        await new Promise<void>(resolve => moxios.wait(resolve));

        const rq = moxios.requests.mostRecent();

        expect(rq.url).toEqual(`/api/proxy/abcdefg/playable?proxyType=VIDEO`);

        await act(async ()=>{
            await rq.respondWith({
                status: 404,
                response: {
                    status: "not_found",
                    detail: "no Some(VIDEO) proxy found for abcdefg"
                }
            });
        });

        expect(mockError.callCount).toEqual(0);
        expect(mockProxyNotFound.callCount).toEqual(1);
        expect(mockProxyNotFound.calledWith("VIDEO")).toBeTruthy();
    });

    it("should invoke the onError callback if loading returns a 500", async ()=>{
        const mockProxyNotFound = sinon.spy();
        const mockError = sinon.spy();

        render(
            <MediaPlayer entryId="abcdefg"
                         playableType="VIDEO"
                         autoPlay={false}
                         onError={mockError}
                         onProxyNotFound={mockProxyNotFound}/>
        );

        await new Promise<void>(resolve => moxios.wait(resolve));

        const rq = moxios.requests.mostRecent();

        expect(rq.url).toEqual(`/api/proxy/abcdefg/playable?proxyType=VIDEO`);

        await act(async ()=>{
            await rq.respondWith({
                status: 500,
                response: {
                    status: "error",
                    detail: "kaboom"
                }
            });
        });

        expect(mockError.callCount).toEqual(1);
        expect(mockProxyNotFound.callCount).toEqual(0);
    });

    it("should prepare a video player for a video proxy", async ()=>{
        const mockProxyNotFound = sinon.spy();
        const mockError = sinon.spy();

        const rendered = render(
            <MediaPlayer entryId="abcdefg"
                         playableType="VIDEO"
                         autoPlay={false}
                         onError={mockError}
                         onProxyNotFound={mockProxyNotFound}/>
        );

        await new Promise<void>(resolve => moxios.wait(resolve));

        const rq = moxios.requests.mostRecent();

        expect(rq.url).toEqual(`/api/proxy/abcdefg/playable?proxyType=VIDEO`);

        await act(async ()=>{
            await rq.respondWith({
                status: 200,
                response: {
                    status: "ok",
                    uri: "https://some/playable/uri",
                    mimeType: {major: "video", minor: "mp4"}
                }
            });
        });

        expect(mockError.callCount).toEqual(0);
        expect(mockProxyNotFound.callCount).toEqual(0);

        const videoPlayers = rendered.querySelectorAll("video");

        expect(videoPlayers.length).toEqual(1);
        expect(videoPlayers[0].getAttribute("src")).toEqual("https://some/playable/uri");
        expect(videoPlayers[0].autoplay).toEqual(false);
    });
});
