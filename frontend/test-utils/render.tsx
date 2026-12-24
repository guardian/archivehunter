import React from "react";
import ReactDOM from "react-dom";
import {act} from "react-dom/test-utils";

const containers = new Set<HTMLDivElement>();

export function render(element: React.ReactElement): HTMLDivElement {
    const container = document.createElement("div");
    document.body.appendChild(container);
    containers.add(container);

    act(() => {
        ReactDOM.render(element, container);
    });

    return container;
}

afterEach(() => {
    containers.forEach(container => {
        act(() => {
            ReactDOM.unmountComponentAtNode(container);
        });
        container.remove();
    });

    containers.clear();
});
