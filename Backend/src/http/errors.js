export class HttpError extends Error {
    constructor(status, title) { 
        super(title); 
        this.status = status; 
    }
}

export function asyncHandler(fn) {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch((err) => next(err));
    };
};

export function sendProblem(res, status, title) {
    return res.status(status).type('application/problem+json').json({
        type: 'about:blank', title, status, requestId: res.locals.requestId
    });
}