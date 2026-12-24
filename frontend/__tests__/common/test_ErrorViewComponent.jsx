import React from 'react';
import {render} from "../../test-utils/render";
import ErrorViewComponent from '../../app/common/ErrorViewComponent';
import sinon from 'sinon';
import assert from 'assert';

describe("ErrorViewComponent", ()=>{
    it("should display an empty para if error object is null",()=>{
        const rendered = render(<ErrorViewComponent error={null}/>);
        expect(rendered.textContent).toEqual("");
    });

    it("should direct user to the console log if there is a request but no response", ()=>{
        const fakeError ={
            request: {
                key: "value"
            }
        };

        console.error = sinon.spy();

        const rendered = render(<ErrorViewComponent error={fakeError}/>);
        expect(rendered.textContent).toEqual("No response from server. See console log for more details.");
        assert(console.error.calledWith("Failed request: ", fakeError.request));
        console.error.reset();
    });

    it("should direct user to the console log if there is no request", ()=>{
        const fakeError = {
            message: "My hovercraft is full of eels"
        };

        console.error = sinon.spy();
        const rendered = render(<ErrorViewComponent error={fakeError}/>);
        expect(rendered.textContent).toEqual("Unable to set up request. See console log for more details.");
        assert(console.error.calledWith('Axios error setting up request: ', fakeError.message));
        console.error.reset();
    });
});