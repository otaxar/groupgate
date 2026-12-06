import React, { Component } from 'react';
import { Modal, Button, Form, Card, Image, Grid, TextArea } from 'semantic-ui-react';
import InlineError from '../messages/InlineError';
import axiosInstance from '../../lib/axiosInstance';
import acad_img from '../../assets/academia.png';

const inlineStyle = {
  modal: {
    marginTop: '0px !important',
    marginLeft: 'auto',
    marginRight: 'auto'
  }
};

class ModalAddCourse extends Component {
  constructor(props) {
    super(props);
    this.state = {
      name: props.name || '',
      descr: props.descr || '',
      url: props.url || '',
      git: props.git || '',
      open: false,
      errors: {},
      nameOK: false,
    };
  }

  componentDidUpdate(prevProps) {
    // Update when editMode changes OR when in edit mode and props change
    if (prevProps.editMode !== this.props.editMode ||
        (this.props.editMode && (
          prevProps.name !== this.props.name ||
          prevProps.descr !== this.props.descr ||
          prevProps.url !== this.props.url ||
          prevProps.git !== this.props.git
        ))) {
      this.setState({
        name: this.props.name || '',
        descr: this.props.descr || '',
        url: this.props.url || '',
        git: this.props.git || '',
        errors: {},
        nameOK: !!this.props.name,
      });
    }
  }

  show = dimmer => () => {
    this.setState({
      dimmer,
      open: true,
      errors: {},
      nameOK: !!this.props.name,
    });
  };

  close = () => {
    this.reset();
  };

  reset = () => {
    this.setState({
      name: '',
      descr: '',
      url: '',
      git: '',
      nameOK: false,
      open: false,
      errors: {},
    });
  };

  validate = () => {
    const errors = {};
    if (!this.state.name) { errors.name = "Can't be blank"; }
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
          descr: this.state.descr ? this.state.descr : '',
          url: this.state.url,
          git: this.state.git
        };
        // editCourse expects (id, payload) - fix argument order
        this.props.update(this.props.index, payload);
      } else {
        let payload = {
          name: this.state.name,
          descr: this.state.descr ? this.state.descr : '',
          url: this.state.url,
          git: this.state.git
        };
        this.props.add(payload);
      }
    }
  };

  render() {
    const { open, dimmer, errors, nameOK } = this.state;
    const isEdit = this.props.editMode;

    return (
      <div>
        {isEdit ? (
          <Button icon='pencil' size='mini' basic floated='right' onClick={this.show('blurring')} />
        ) : (
          <Button id='add' basic color='blue' onClick={this.show('blurring')}> + Add Course</Button>
        )}
        <Modal size='small' dimmer={dimmer} open={open} onClose={this.close} style={inlineStyle.modal} >
          <Modal.Header>{isEdit ? 'Edit Course' : '+ Add Course'}</Modal.Header>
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
                                placeholder='Course name (required)'
                                type='text'
                                id='courseName'
                                name='name'
                                className='login-form-control'
                                value={this.state.name}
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
                          <Grid.Column width={16}>
                            <Form.Input
                              id='courseDescr'
                              name='descr'
                              control={TextArea}
                              autoHeight
                              placeholder='Description'
                              value={this.state.descr}
                              onChange={(e) => this.setState({ descr: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column>
                            <Form.Input
                              id='courseUrl'
                              name='url'
                              width={16}
                              placeholder='Project website (Paste the HTTP address here) '
                              value={this.state.url}
                              onChange={(e) => this.setState({ url: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Input
                              id='courseGit'
                              name='git'
                              placeholder='Git repository (Paste the HTTP address here) '
                              value={this.state.git}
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
            <Button color='black' onClick={this.close}>
              Cancel
            </Button>
            <Button
              disabled={!nameOK}
              positive
              icon='checkmark'
              labelPosition='right'
              content='Save'
              onClick={this.onSubmit}
            />
          </Modal.Actions>
        </Modal>
      </div>
    );
  }
}

export default ModalAddCourse;
