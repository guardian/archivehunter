import React from 'react';
import {render} from "../../test-utils/render";
import SizeInput from '../../app/common/SizeInput';
import sinon from 'sinon';

describe("SizeInput", ()=>{
    it("should set its internal values based on incoming props", ()=>{
        const updateCbMock = sinon.spy();
        const componentRef = React.createRef();

        const rendered = render(
            <SizeInput
                ref={componentRef}
                sizeInBytes={20480}
                didUpdate={updateCbMock}
            />
        );

        const input = rendered.querySelector("input.MuiInput-input");

        expect(input).not.toBeNull();
        expect(input.valueAsNumber).toEqual(20);
        expect(componentRef.current.state.multiplier).toEqual(1);
    })
});
