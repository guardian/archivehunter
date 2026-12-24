import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import axios from 'axios';
import EntryThumbnail from '../../app/Entry/EntryThumbnail.jsx';



const renderers = [];

async function renderThumbnail(element) {
    let rendered;

    await act(async () => {
        rendered = TestRenderer.create(element);
        renderers.push(rendered);
    });

    return rendered;
}

beforeEach(() => {
    jest.spyOn(axios, "get").mockResolvedValue({
        data: {uri: null}
    });
});

afterEach(() => {
    act(() => {
        renderers.forEach(rendered => rendered.unmount());
    });

    renderers.length = 0;
    jest.restoreAllMocks();
});

describe("EntryThumbnail", ()=>{
    it("should return a video icon for a video MIME type",async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={{major: "video", minor: "something"}} fileExtension="xxx" entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("film");
    });

    it("should return an audio icon for an audio MIME type",async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={{major: "audio", minor: "something"}} fileExtension="xxx" entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("volume-up");
    });

    it("should return an image icon for an image MIME type",async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={{major: "image", minor: "something"}} fileExtension="xxx" entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("image");
    });

    it("should return a generic icon for any other MIME type",async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={{major: "rhubarb", minor: "something"}} fileExtension="xxx" entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("file");
    });

    it("should return a video icon for a video extension with octet-stream MIME type",async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={{major: "application", minor: "octet-stream"}} fileExtension="mov" entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("film");
    });

    it("should return an audio icon for an audio extension with octet-stream MIME type",async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={{major: "application", minor: "octet-stream"}} fileExtension="WAV" entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("volume-up");
    });

    it("should return an image icon for an image extension with octet-stream MIME type",async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={{major: "application", minor: "octet-stream"}} fileExtension="jpg" entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("image");
    });

    it("should return a generic icon for any other extension with octet-stream MIME type",async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={{major: "application", minor: "octet-stream"}} fileExtension="xxx" entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("file");
    });

    it("should not crash on a null file extension", async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={{major: "application", minor: "octet-stream"}} fileExtension={null} entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("file");
    });

    it("should not crash on a null mimeType", async ()=>{
        const rendered=await renderThumbnail(<EntryThumbnail mimeType={null} fileExtension="xxx" entryId="1234"/>);
        expect(rendered.root.findByType(FontAwesomeIcon).props.icon).toEqual("file");
    })
});