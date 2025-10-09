declare global {
    namespace jest {
        interface Matchers<R> {
            toBeOneOf(expected: any[]): R;
        }
    }
}
export {};
//# sourceMappingURL=setup.d.ts.map