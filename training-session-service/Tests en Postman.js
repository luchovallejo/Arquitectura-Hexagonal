pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Service is healthy", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.status).to.eql("healthy");
});