
exports.handler = function(context, event) {
    var request = JSON.parse(event.body);

    context.callback({mrFunction: "sends his {{Test_Test}} regards", body: request});
};
