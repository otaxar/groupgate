import React, { Component } from "react"
import { Modal, Dropdown, Button, Form, Card, Grid, TextArea, Popup  } from "semantic-ui-react"
import InlineError from "../messages/InlineError";
import axiosInstance from "../../lib/axiosInstance";

const inlineStyle = {
  modal: {
    marginTop: "0px !important",
    marginLeft: "auto",
    marginRight: "auto"
  }
};

const statOptions = [
  { key: "1", text: "Open", value: "Open" },
  { key: "2", text: "Closed", value: "Closed" },
];

class ModalAddGroup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      name: props.name,
      status: props.status,
      course: props.course,
      descr: props.descr,
      owner: props.currName,
      url: props.url,
      git: props.git,
      open: false,
      errors: {},
      nameOK: false,
      statusOK: false,
      courseOptions: [],
    };
  }

  componentDidMount() {
    if (this.props.udId) {
      let tmp = [];
      axiosInstance.get("/userdetails/" + this.props.udId + "/coursesTaken")
        .then(response => {
          response.data.map((course) => {
            return tmp.push({ key: course.name, text: course.name, value: course.name });
          });
          this.setState({ courseOptions: tmp });
        })
        .catch((error) => console.log("Cannot get courses: ", error.response));
    }
  }

  show = dimmer => () => {
    this.setState({
      dimmer,
      open: true,
      errors: {},
      url: ""
    });
  };

  close = () => {
    this.reset();
  };

  reset = () => {
    this.setState({
      courseOptions: [],
      nameOK: false,
      statusOK: false,
      open: false,
      errors: {},
    });
  }

  validate = () => {
    const errors = {};
    if (!this.state.name) { errors.name = "Can't be blank"; }
    if (!this.state.status) { errors.status = "Status must be selected"; }
    return errors;
  };

  onSubmit = () => {
    const errors = this.validate();
    this.setState({ errors });

    if (Object.keys(errors).length === 0) {
      this.setState({ open: false });
      if (this.props.editMode) {
        let payload = {
          name: this.state.name,
          status: this.state.status,
          course: this.state.course,
          descr: this.state.descr ? this.state.descr : "",
          url: this.state.url,
          git: this.state.git
        };
        this.props.update(payload, this.props.index);
      } else {
        let payload = {
          name: this.state.name,
          status: this.state.status,
          course: this.state.course,
          owner: this.props.currName,
          descr: this.state.descr ? this.state.descr : "",
          url: this.state.url,
          git: this.state.git,
          rLock: false
        };
        this.props.add(payload, this.state.course);
      }
    }
  };

  render() {
    const { open, dimmer, errors, courseOptions, nameOK, statusOK } = this.state;

    return (
      <div>
        {this.props.editMode ?
          <Popup
            trigger={
              <Button icon="pencil" size="mini" basic floated="right" onClick={this.show("blurring")} />
            }
            content="Edit"
            size="tiny"
          />
          : <Button id="add" basic color="blue" onClick={this.show("blurring")}> + Add Group</Button>
        }
        <Modal size="tiny" dimmer={dimmer} open={open} onClose={this.close} style={inlineStyle.modal} >
          <Modal.Header>+ Add Group</Modal.Header>
          <Modal.Content>
            <Card.Group itemsPerRow={1}>
              <Card>
                <Card.Content>
                  <Card.Description>
                    <Form>
                      <Grid>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field>
                              {errors.name && <InlineError text={errors.name} />}
                              <Form.Input
                                fluid
                                placeholder="Group name (required)"
                                type="text"
                                id="name"
                                name="name"
                                className="login-form-control"
                                defaultValue={this.props.name}
                                onChange={(e) => {
                                  this.setState({ name: e.target.value });
                                  if (e.target.value)
                                    this.setState({ nameOK: true });
                                  else
                                    this.setState({ nameOK: false });
                                }}
                              />
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={7}>
                            <Dropdown
                              selection
                              options={statOptions}
                              placeholder="Select Status (required)"
                              value={this.props.status}
                              onChange={(e, { value }) => {
                                console.log("changing status: ", value);
                                this.setState({ status: value, statusOK: true });
                              }}
                            />
                            {errors.status && <InlineError text={errors.status} />}
                          </Grid.Column>
                          <Grid.Column width={1} />
                          <Grid.Column width={7}>
                            <Dropdown
                              selection
                              options={courseOptions}
                              placeholder="Select Course"
                              value={this.props.course}
                              onChange={(e, { value }) => {
                                console.log("changing course: ", value);
                                this.setState({ course: value });
                              }}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Input
                              id="descr"
                              name="descr"
                              control={TextArea}
                              autoHeight
                              placeholder="Description"
                              defaultValue={this.props.descr}
                              onChange={(e) => this.setState({ descr: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column>
                            <Form.Input
                              id="url"
                              name="url"
                              width={16}
                              placeholder="Project website (Paste the HTTP address here) "
                              defaultValue={this.props.url}
                              onChange={(e) => this.setState({ url: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Input
                              id="git"
                              name="git"
                              placeholder="Git repository (Paste the HTTP address here) "
                              defaultValue={this.props.git}
                              width={16}
                              onChange={(e) => this.setState({ git: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                      </Grid>
                    </Form>
                  </Card.Description><br />
                  <Card.Description>
                  </Card.Description>
                  <br />
                </Card.Content>
              </Card>
            </Card.Group>
          </Modal.Content>
          <Modal.Actions>
            <Button color="black" onClick={this.close}>
              Cancel
            </Button>
            <Button
              disabled={!(nameOK && statusOK)}
              positive
              icon="checkmark"
              labelPosition="right"
              content="Save"
              onClick={this.onSubmit}
            />
          </Modal.Actions>
        </Modal>
      </div>
    );
  }
}

export default ModalAddGroup;
