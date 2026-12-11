import React, { Component } from 'react'
import { Modal, Dropdown, Button, Form, Card, Grid, TextArea, Popup  } from 'semantic-ui-react'
import InlineError from '../messages/InlineError'
import axiosInstance from '../../lib/axiosInstance'

const inlineStyle = {
  modal: {
    marginTop: '0px !important',
    marginLeft: 'auto',
    marginRight: 'auto'
  }
}

const statOptions = [
  { key: '1', text: 'Open', value: 'Open' },
  { key: '2', text: 'Closed', value: 'Closed' },
]

class ModalAddGroup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      name: props.name || '',
      status: props.status || '',
      course: props.course || '',
      descr: props.descr || '',
      owner: props.currName || '',
      url: props.url || '',
      git: props.git || '',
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
      axiosInstance.get('/userdetails/' + this.props.udId + '/coursesTaken')
        .then(response => {
          response.data.map((course) => {
            return tmp.push({ key: course.name, text: course.name, value: course.name });
          });
          this.setState({ courseOptions: tmp });
        })
        .catch((error) => console.log('Cannot get courses: ', error.response));
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.editMode !== this.props.editMode || 
        prevProps.name !== this.props.name ||
        prevProps.status !== this.props.status ||
        prevProps.course !== this.props.course ||
        prevProps.descr !== this.props.descr ||
        prevProps.url !== this.props.url ||
        prevProps.git !== this.props.git) {
      this.setState({
        name: this.props.name || '',
        status: this.props.status || '',
        course: this.props.course || '',
        descr: this.props.descr || '',
        url: this.props.url || '',
        git: this.props.git || '',
        errors: {},
        nameOK: !!this.props.name,
        statusOK: !!this.props.status,
      });
    }
  }

  show = dimmer => () => {
    this.setState({
      dimmer,
      open: true,
      errors: {},
      nameOK: !!this.props.name,
      statusOK: !!this.props.status,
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
          descr: this.state.descr ? this.state.descr : '',
          url: this.state.url,
          git: this.state.git
        };
        // Call update with (id, payload) - parent handles response and state update
        this.props.update(this.props.index, payload);
      } else {
        let payload = {
          name: this.state.name,
          status: this.state.status,
          course: this.state.course,
          owner: this.props.currName,
          descr: this.state.descr ? this.state.descr : '',
          url: this.state.url,
          git: this.state.git,
          rLock: false
        };
        this.props.add(payload, this.state.course);
      }
    } else {
      // Errors present, do nothing (modal stays open or parent handles error display)
    }
  };

  render() {
    const { open, dimmer, errors, courseOptions, nameOK, statusOK } = this.state;
    const isEdit = this.props.editMode;

    return (
      <div>
        {isEdit ? (
          <Popup
            trigger={
              <Button icon='pencil' size='mini' basic floated='right' onClick={this.show('blurring')} />
            }
            content='Edit'
            size='tiny'
          />
        ) : (
          <Button id='add' basic color='blue' onClick={this.show('blurring')}> + Add Group</Button>
        )}
        <Modal size='small' dimmer={dimmer} open={open} onClose={this.close} style={inlineStyle.modal} >
          <Modal.Header>{isEdit ? 'Edit Group' : '+ Add Group'}</Modal.Header>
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
                                placeholder='Group name (required)'
                                type='text'
                                id='name'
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
                          <Grid.Column width={7}>
                            <Dropdown
                              selection
                              options={statOptions}
                              placeholder='Select Status (required)'
                              value={this.state.status}
                              onChange={(e, { value }) => {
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
                              placeholder='Select Course'
                              value={this.state.course}
                              onChange={(e, { value }) => {
                                this.setState({ course: value });
                              }}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Input
                              id='descr'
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
                              id='url'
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
                              id='git'
                              name='git'
                              placeholder='Git repository (Paste the HTTP address here) '
                              value={this.state.git}
                              width={16}
                              onChange={(e) => this.setState({ git: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                      </Grid>
                      {this.props.editMode && (
                        <div style={{ marginTop: '14px' }}>
                          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Group Members</label>
                          {this.props.members && this.props.members.length > 0 ? (
                            this.props.members.map((member) => (
                              <span
                                key={member.id}
                                style={{
                                  display: 'inline-flex', alignItems: 'center',
                                  border: '1px solid #d4d4d5', borderRadius: '4px',
                                  padding: '4px 8px', marginRight: '8px', marginBottom: '6px',
                                  background: '#f9fafb'
                                }}
                              >
                                <span style={{ marginRight: '8px' }}>{member.username}</span>
                                <Button
                                  type='button'
                                  size='mini'
                                  basic
                                  color='red'
                                  compact
                                  onClick={() => {
                                    if (window.confirm('Remove ' + member.username + ' from this group?')) {
                                      this.props.onRemoveMember(member.id);
                                    }
                                  }}
                                >
                                  Remove
                                </Button>
                              </span>
                            ))
                          ) : (
                            <span style={{ color: '#888' }}>No members in this group</span>
                          )}
                        </div>
                      )}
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
              disabled={!(nameOK && statusOK)}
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

export default ModalAddGroup;
