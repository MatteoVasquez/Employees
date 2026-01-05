import MessageToast from "sap/m/MessageToast";
import Controller from "sap/ui/core/mvc/Controller";
import JSONModel from "sap/ui/model/json/JSONModel";
import ResourceModel from "sap/ui/model/resource/ResourceModel";

/**
 * @namespace project2.controller
 */
export default class main extends Controller {
  /*eslint-disable @typescript-eslint/no-empty-function*/
  public onInit(): void | undefined {
    this.loadModel();
  }
  private loadModel(): void {
    let data = {
      recipient: {
        name: "world",
      },
    };
    let model = new JSONModel(data);
    this.getView()?.setModel(model, "view");
  }

  public onShow(): void {
    let resourceModel = (this.getView() as View).getModel("i18n") as ResourceModel;
    //let resourceModel = (this.getOwnerComponent() as UIComponent).getModel(
      //"i18n"
    //) as ResourceModel;

    let sMessage = (
      resourceModel.getResourceBundle() as ResourceModel
    ).getText("hello") as string;

    MessageToast.show(sMessage);
  }
}
