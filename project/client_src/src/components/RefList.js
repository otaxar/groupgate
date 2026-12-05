import React, { Component } from 'react';
import { Card, Grid, Label, Button, Image, Icon, Modal, Popup, Form, Dropdown, TextArea } from 'semantic-ui-react';
import ModalAddRef from './modals/ModalAddRef';
import ModalDelete from './modals/ModalDelete';
import Ref from './Ref';
import InlineError from './messages/InlineError';
import axiosInstance from '../lib/axiosInstance';

const inlineStyle = {
  modal: {
    marginTop: '0px !important',
    marginLeft: 'auto',
    marginRight: 'auto'
  }
};

class RefList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      refs: [],
      refName: '',
      refDescr: '',
      refUrl: '',
      open: false,
      errors: {},
      nameOK: false,
    };
    this.show = this.show.bind(this);
    this.close = this.close.bind(this);
    this.reset = this.reset.bind(this);
    this.validate = this.validate.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  componentDidMount() {
    if (this.props.udId) {
      axiosInstance.get('/userdetails/' + this.props.udId + '/refsActive')
        .then((response) => {
          this.setState({ refs: response.data });
        })
        .catch((error) => console.log('Cannot get refs: ', error.response));
    }
  }

  show = dimmer => () => {
    this.setState({
      dimmer,
      open: true,
      errors: {},
      refName: '',
      refDescr: '',
      refUrl: ''
    });
  };

  close = () => {
    this.reset();
  };

  reset = () => {
    this.setState({
      nameOK: false,
      open: false,
      errors: {},
    });
  }

  validate = () => {
    const errors = {};
    if (!this.state.refName) { errors.name = "Can't be blank"; }
    if (!this.state.refUrl) { errors.url = "URL can't be blank"; }
    return errors;
  };

  onSubmit = () => {
    const errors = this.validate();
    this.setState({ errors });

    if (Object.keys(errors).length === 0) {
      this.setState({ open: false });
      // Model requires 'provider' and 'url' - use name as provider
      let payload = {
        provider: this.state.refName,
        url: this.state.refUrl,
        descr: this.state.refDescr ? this.state.refDescr : ''
      };
      axiosInstance.post('/userdetails/' + this.props.udId + '/refsActive', payload)
        .then((response) => {
          var newRefs = this.state.refs.concat(response.data);
          this.setState({ refs: newRefs });
        })
        .catch((error) => console.log('Cannot create ref: ', error.response));
    }
  };

  deleteRef = (id) => {
    axiosInstance.delete('/userdetails/' + this.props.udId + '/refsActive/' + id)
      .then(() => {
        var newRefs = this.state.refs.filter(ref => ref.id !== id);
        this.setState({ refs: newRefs });
      })
      .catch((error) => console.log('Cannot delete ref: ', error.response));
  };

  editRef = (id, payload) => {
    // Map name to provider for update
    let updatePayload = { ...payload };
    if (updatePayload.name) {
      updatePayload.provider = updatePayload.name;
      delete updatePayload.name;
    }
    axiosInstance.put('/userdetails/' + this.props.udId + '/refsActive/' + id, updatePayload)
      .then((response) => {
        var newRefs = this.state.refs.map(ref => ref.id === id ? response.data : ref);
        this.setState({ refs: newRefs });
      })
      .catch((error) => console.log('Cannot update ref: ', error.response));
  };

  render() {
    const { open, dimmer, errors, nameOK } = this.state;

    return (
      <div>
        <Popup
          trigger={
            <Button id='add' basic color='blue' onClick={this.show('blurring')}> + Add Ref</Button>
          }
          content='Add a new reference'
          size='tiny'
        />
        <Modal size='small' dimmer={dimmer} open={open} onClose={this.close} style={inlineStyle.modal} >
          <Modal.Header>+ Add Ref</Modal.Header>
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
                                placeholder='Reference name / Provider (required)'
                                type='text'
                                id='refName'
                                name='refName'
                                className='login-form-control'
                                value={this.state.refName}
                                onChange={(e) => {
                                  this.setState({ refName: e.target.value });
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
                              id='refDescr'
                              name='refDescr'
                              control={TextArea}
                              autoHeight
                              placeholder='Description'
                              value={this.state.refDescr}
                              onChange={(e) => this.setState({ refDescr: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column>
                            {errors.url && <InlineError text={errors.url} />}
                            <Form.Input
                              id='refUrl'
                              name='refUrl'
                              width={16}
                              placeholder='Reference URL (required, paste the HTTP address here) '
                              value={this.state.refUrl}
                              onChange={(e) => this.setState({ refUrl: e.target.value })}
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
              disabled={!nameOK || !this.state.refUrl}
              positive
              icon='checkmark'
              labelPosition='right'
              content='Save'
              onClick={this.onSubmit}
            />
          </Modal.Actions>
        </Modal>
        <div>
          {this.state.refs.map((ref) => (
            <Ref
              key={ref.id}
              index={ref.id}
              udId={this.props.udId}
              provider={ref.provider}
              descr={ref.descr}
              url={ref.url}
              delete={this.deleteRef}
              update={this.editRef}
              buttons={true}
            />
          ))}
        </div>
      </div>
    );
  }
}

export default RefList;
