import React from 'react';
import {render} from "../../test-utils/render";
import TimestampFormatter from '../../app/common/TimestampFormatter';

describe("TimestampFormatter", ()=> {
    it("should display the time provided to it", () => {
        const rendered = render(<TimestampFormatter relative={false} value="2018-01-01T12:13:14+00:00"/>);
        expect(rendered.textContent).toEqual("2018-01-01T12:13:14+00:00");
    });
});