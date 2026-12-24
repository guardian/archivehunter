import React from 'react';
import {render} from "../../test-utils/render";
import TimeIntervalComponent from '../../app/common/TimeIntervalComponent';
import sinon from 'sinon';
import assert from 'assert';

describe("TimeIntervalComponent", ()=> {
    it("should render seconds only", () => {
        const rendered = render(<TimeIntervalComponent editable={false} value={32}/>);
        expect(rendered.querySelector('p.duration').textContent).toEqual("32 seconds");
    });

    it("should render minutes and seconds", () => {
        const rendered = render(<TimeIntervalComponent editable={false} value={125}/>);
        expect(rendered.querySelector('p.duration').textContent).toEqual("2 minutes, 5 seconds");
    });

    it("should render hours, minutes and seconds", () => {
        const rendered = render(<TimeIntervalComponent editable={false} value={3725}/>);
        expect(rendered.querySelector('p.duration').textContent).toEqual("1 hour, 2 minutes, 5 seconds");
    });

    it("should render singular minutes", () => {
        const rendered = render(<TimeIntervalComponent editable={false} value={65}/>);
        expect(rendered.querySelector('p.duration').textContent).toEqual("1 minute, 5 seconds");
    });

    it("should render hours, and minutes only", () => {
        const rendered = render(<TimeIntervalComponent editable={false} value={3660}/>);
        expect(rendered.querySelector('p.duration').textContent).toEqual("1 hour, 1 minute");
    });

    it("should render hours only", () => {
        const rendered = render(<TimeIntervalComponent editable={false} value={7200}/>);
        expect(rendered.querySelector('p.duration').textContent).toEqual("2 hours");
    });
});