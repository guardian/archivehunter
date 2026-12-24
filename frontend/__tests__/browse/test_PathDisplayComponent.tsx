import React from "react";
import {render} from "../../test-utils/render";
import PathDisplayComponent from "../../app/browse/PathDisplayComponent";

describe("PathDisplayComponent", ()=>{
    it("should render a horizontal flexbox with an element for each path part", ()=>{
        const rendered = render(<PathDisplayComponent path="path/to/my/files"/>);

        const pathElems = rendered.querySelectorAll("p.MuiTypography-root");
        expect(pathElems.length).toEqual(4);
        expect(pathElems[0].textContent).toEqual("path");
        expect(pathElems[1].textContent).toEqual("to");
        expect(pathElems[2].textContent).toEqual("my");
        expect(pathElems[3].textContent).toEqual("files");

        const iconElems = rendered.querySelectorAll("svg.MuiSvgIcon-root");
        expect(iconElems.length).toEqual(4);    //one lead-in icon, then one for each path segment except the last
    });

    it("should not fail if the path is empty", ()=>{
        const rendered = render(<PathDisplayComponent path=""/>);
        const pathElems = rendered.querySelectorAll("p.MuiTypography-root");
        expect(pathElems.length).toEqual(0);
        const iconElems = rendered.querySelectorAll("svg.MuiSvgIcon-root");
        expect(iconElems.length).toEqual(1);    //one lead-in icon, then one for each path segment except the last
    })
});