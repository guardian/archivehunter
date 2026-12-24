import React from 'react';
import {render} from "../../test-utils/render";
import BreadcrumbComponent from '../../app/common/BreadcrumbComponent';
import {BrowserRouter} from 'react-router-dom';

describe("BreadcrumbComponent", ()=> {
    it("should render a path to a set of clickable breadcrumbs", ()=>{
        const rendered = render(<BrowserRouter root="/"><BreadcrumbComponent path="/path/to/some/page"/></BrowserRouter>);
        console.log(rendered.innerHTML);

        const links = rendered.querySelectorAll("span a");
        expect(links[0].getAttribute("href")).toEqual("/path");
        expect(links[0].textContent).toEqual("path");
        expect(links[1].getAttribute("href")).toEqual("/path/to");
        expect(links[1].textContent).toEqual("to");
        expect(links[2].getAttribute("href")).toEqual("/path/to/some");
        expect(links[2].textContent).toEqual("some");
        expect(links[3].getAttribute("href")).toEqual("/path/to/some/page");
        expect(links[3].textContent).toEqual("page");
        expect(links.length).toEqual(4)
    });
});