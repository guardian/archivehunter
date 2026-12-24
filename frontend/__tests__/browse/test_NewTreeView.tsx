import React from "react";
import moxios from "moxios";
import {loadInPaths, TreeLeaf} from "../../app/browse/NewTreeView";
import {render} from "../../test-utils/render";
import {TreeView} from "@material-ui/lab";
import sinon from "sinon";
import {PathEntry} from "../../app/types";
import {act} from "react-dom/test-utils";

describe("loadInPaths", ()=>{
    beforeEach(()=>moxios.install());
    afterEach(()=>moxios.uninstall());

    it("should make a request then parse data into PathEntry objects", (done)=>{
        const resultPromise = loadInPaths("my-collection","some-path");

        moxios.wait(async ()=>{
            const request = moxios.requests.mostRecent();
            expect(request.url).toEqual("/api/browse/my-collection?prefix=some-path");
            try {
                await act(async () => {
                    await request.respondWith({
                        status: 200,
                        response: {
                            status: "ok",
                            entityClass: "directory",
                            entries: [
                                "path/to/directory/content1/",
                                "path/to/directory/content2/",
                                "path/to/directory/content3/",
                            ]
                        }
                    });
                const result = await resultPromise;

                //console.log(result);
                expect(result.length).toEqual(3);

                expect(result[0]).toEqual({name: "content1", fullpath: "path/to/directory/content1/", idx: 0});
                expect(result[1]).toEqual({name: "content2", fullpath: "path/to/directory/content2/", idx: 1});
                expect(result[2]).toEqual({name: "content3", fullpath: "path/to/directory/content3/", idx: 2});
                done();
                });
            } catch(err) {
                done.fail(err);
            }
        })
    })
});

describe("TreeLeaf", ()=>{
    beforeEach(()=>moxios.install());
    afterEach(()=>moxios.uninstall());

    it("should load in data when it is clicked", async ()=>{
        const leafSelectedSpy = sinon.spy();

        const sampleNode:PathEntry = {
            name: "directory",
            fullpath: "path/to/directory/",
            idx: 0
        };

        const rendered = render(
            <TreeView>
                <TreeLeaf path={sampleNode}
                          leafWasSelected={leafSelectedSpy}
                          collectionName="my-collection"
                          parentKey="0"/>
            </TreeView>
        );

        const label = rendered.querySelector("div.MuiTreeItem-label");
        expect(label).not.toBeNull();
        expect(label!.textContent).toEqual("directory");

        const icon = rendered.querySelector<HTMLDivElement>(
            "div.MuiTreeItem-iconContainer"
        );

        expect(icon).not.toBeNull();

        act(()=>{
            icon!.click();
        });

        await new Promise<void>(resolve => moxios.wait(resolve));

        const request = moxios.requests.mostRecent();

        expect(request.url).toEqual(
            "/api/browse/my-collection?prefix=path/to/directory/"
        );

        await act(async ()=>{
            await request.respondWith({
                status: 200,
                response: {
                    status: "ok",
                    entityClass: "directory",
                    entries: [
                        "path/to/directory/content1/",
                        "path/to/directory/content2/",
                        "path/to/directory/content3/",
                    ]
                }
            });
        });

        const labels = Array.from(
            rendered.querySelectorAll("div.MuiTreeItem-label")
        ).map(element => element.textContent);

        expect(labels).toEqual([
            "directory",
            "content1",
            "content2",
            "content3"
        ]);
    });
});
