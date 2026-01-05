sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "proyectofinal/model/models",
    "sap/ui/model/odata/v2/ODataModel",
  ],
  (UIComponent, models, ODataModel) => {
    "use strict";

    return UIComponent.extend("proyectofinal.Component", {
      metadata: {
        manifest: "json",
        interfaces: ["sap.ui.core.IAsyncContentCreation"],
      },

      init() {
        UIComponent.prototype.init.apply(this, arguments);
        this.setModel(models.createDeviceModel(), "device");

        const sServiceUrl = "/sap/opu/odata/sap/ZEMPLOYEES_SRV/";
        const oODataModel = new ODataModel(sServiceUrl, {
          useBatch: true,
          defaultBindingMode: "TwoWay",
        });
        this.setModel(oODataModel, "modeloOdata");
        this.getRouter().initialize();
      },
    });
  }
);
