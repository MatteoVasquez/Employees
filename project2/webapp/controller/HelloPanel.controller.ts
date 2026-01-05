import Dialog from "sap/m/Dialog";
import MessageToast from "sap/m/MessageToast";
import Fragment from "sap/ui/core/Fragment";
import Controller from "sap/ui/core/mvc/Controller";
import View from "sap/ui/core/mvc/View";

import ResourceModel from "sap/ui/model/resource/ResourceModel";

/**
 * @namespace project2.controller
 */
export default class HelloPanel extends Controller {
  private dialog: Dialog;

  /*eslint-disable @typescript-eslint/no-empty-function*/
  public onInit(): void {}

  public onShow(): void {
    let resourceModel = (this.getView() as View).getModel(
      "i18n"
    ) as ResourceModel;
    //let resourceModel = (this.getOwnerComponent() as UIComponent).getModel(
    //"i18n"
    //) as ResourceModel;

    let sMessage = (resourceModel.getResourceBundle() as ResourceModel).getText(
      "hello"
    ) as string;

    MessageToast.show(sMessage);
  }

  public async Dialog(): Promise<void> {
    let view = this.getView() as View;

    if (!this.dialog) {
      this.dialog = await Fragment.load({
        id: view.getId(),
        name: "project2.fragmentos.HelloDialog",
        controller: this
      }) as Dialog;
    }

    view.addDependent(this.dialog);
    this.dialog.open();
  }

    public onCloseDialog(): void {
      this.dialog.close()
    }
}
