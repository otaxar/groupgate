import { EmptyGroupsIllustration } from '../assets/Illustrations';
import React, { Component } from 'react';
import { Card, Grid, Label, Button, Image, Icon, Modal, Popup, Form, Dropdown, TextArea } from 'semantic-ui-react';
import ModalAddGroup from './modals/ModalAddGroup';
import ModalDelete from './modals/ModalDelete';
import Group from './Group';
import InlineError from './messages/InlineError';
import axiosInstance from '../lib/axiosInstance';

const inlineStyle = {
  modal: {
    marginTop: '0px !important',
    marginLeft: 'auto',
    marginRight: 'auto'
  }
};

class GroupList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      groups: [],              // Groups owned (admin)
      memberships: [],         // list of membership refs
      mGroups: [],             // Groups where being a member
      groupName: '',
      groupStatus: '',
      groupCourse: '',
      groupDescr: '',
      groupUrl: '',
      groupGit: '',
      open: false,
      errors: {},
      nameOK: false,
      statusOK: false,
      courseOptions: [],
    };
    this.show = this.show.bind(this);
    this.close = this.close.bind(this);
    this.reset = this.reset.bind(this);
    this.validate = this.validate.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (this.props.udId && this.props.udId !== prevProps.udId) {
      this.componentDidMount();
    }
  }

  componentDidMount() {
    if (this.props.udId) {
      var tmp = [];
      axiosInstance.get('/userdetails/' + this.props.udId + '/coursesTaken')
        .then((response) => {
          response.data.map((course) => {
            tmp.push({ key: course.name, text: course.name, value: course.name });
          });
          this.setState({ courseOptions: tmp });
        })
        .catch((error) => console.log('Cannot get courses: ', error.response));

      // GET MY GROUPS (ADMIN) - groups where I am owner (userId or userdetailId)
      if (this.props.admin) {
        var filter = encodeURIComponent(JSON.stringify({
          where: {
            or: [
              { userId: this.props.userId },
              { userdetailId: this.props.udId }
            ]
          }
        }));
        axiosInstance.get('/groups?filter=' + filter)
          .then((response) => {
            this.setState({ groups: response.data });
          })
          .catch((error) => console.log('Cannot get group: ', error.response));
      }

      // GET MY GROUPS (MEMBER ONLY) - groups where I am a member (exclude admin groups)
      if (!this.props.admin) {
        axiosInstance.get('/userdetails/' + this.props.udId + '/members')
          .then((response) => {
            this.setState({ memberships: response.data });
          })
          .then(() => {
            for (let i = 0; i < this.state.memberships.length; i++) {
              var groupId = this.state.memberships[i].groupId;
              axiosInstance.get('/groups/' + groupId)
                .then((response) => {
                  var group = response.data;
                  // Exclude groups where current user is admin (userId or userdetailId matches)
                  var isAdmin = String(group.userId) === String(this.props.userId) ||
                                String(group.userdetailId) === String(this.props.udId);
                  if (!isAdmin) {
                    this.setState(prev => {
                      // Deduplicate by group.id
                      var exists = prev.mGroups.some(g => String(g.id) === String(group.id));
                      if (!exists) {
                        return { mGroups: [...prev.mGroups, group] };
                      }
                      return null;
                    });
                  }
                })
                .catch((error) => console.log('Get group error: ', error.response));
            }
          })
          .catch((error) => console.log('Cannot get memberships: ', error.response));
      }
    }
  }

  show = dimmer => () => {
    this.setState({
      dimmer,
      open: true,
      errors: {},
      groupName: '',
      groupStatus: '',
      groupCourse: '',
      groupDescr: '',
      groupUrl: '',
      groupGit: ''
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
    if (!this.state.groupName) { errors.name = "Can't be blank"; }
    if (!this.state.groupStatus) { errors.status = 'Status must be selected'; }
    return errors;
  };

  onSubmit = () => {
    const errors = this.validate();
    this.setState({ errors });

    if (Object.keys(errors).length === 0) {
      this.setState({ open: false });
      let payload = {
        name: this.state.groupName,
        status: this.state.groupStatus,
        course: this.state.groupCourse,
        descr: this.state.groupDescr ? this.state.groupDescr : '',
        url: this.state.groupUrl,
        git: this.state.groupGit,
        rLock: false,
        owner: this.props.currName
      };
      // Create group via direct endpoint with userId in payload
      var createPayload = Object.assign({}, payload, { userId: this.props.userId, userdetailId: this.props.udId });
      axiosInstance.post('/groups', createPayload)
        .then((response) => {
          var newGroup = Object.assign({}, response.data, { owner: this.props.currName });
          var newGroups = this.state.groups.concat(newGroup);
          this.setState({ groups: newGroups });
        })
        .catch((error) => console.log('Cannot create group: ', error.response));
    }
  };

  deleteGroup = (id) => {
    axiosInstance.delete('/groups/' + id)
      .then(() => {
        var newGroups = this.state.groups.filter(group => group.id !== id);
        this.setState({ groups: newGroups });
      })
      .catch((error) => console.log('Cannot delete group: ', error.response));
  };

  editGroup = (id, payload) => {
    // Use PATCH for partial update (PUT requires all required fields including userId)
    var editPayload = Object.assign({}, payload);
    delete editPayload.userId;
    delete editPayload.userdetailId;
    delete editPayload.owner;  // owner is preserved by backend hook
    axiosInstance.patch('/groups/' + id, editPayload)
      .then((response) => {
        var newGroups = this.state.groups.map(group => group.id === id ? response.data : group);
        this.setState({ groups: newGroups });
      })
      .catch((error) => console.log('Cannot update group: ', error.response));
  };

  lockGroup = (id) => {
    var newGroups = this.state.groups.map(g => String(g.id) === String(id) ? Object.assign({}, g, { rLock: true }) : g);
    this.setState({ groups: newGroups });
    axiosInstance.patch('/groups/' + id, { rLock: true })
      .catch((error) => console.log('Cannot lock group: ', error.response));
  };

  render() {
    const { open, dimmer, errors, courseOptions, nameOK, statusOK } = this.state;
    const statOptions = [
      { key: '1', text: 'Open', value: 'Open' },
      { key: '2', text: 'Closed', value: 'Closed' },
    ];

    return (
      <div>
        {this.props.addButton ? (
          <Popup
            trigger={
              <Button id='add' basic color='blue' onClick={this.show('blurring')}> + Add Group</Button>
            }
            content='Add a new group'
            size='tiny'
          />
        ) : (
          <div></div>
        )}
        <Modal size='small' dimmer={dimmer} open={open} onClose={this.close} style={inlineStyle.modal} >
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
                                placeholder='Group name (required)'
                                type='text'
                                id='groupName'
                                name='groupName'
                                className='login-form-control'
                                value={this.state.groupName}
                                onChange={(e) => {
                                  this.setState({ groupName: e.target.value });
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
                              value={this.state.groupStatus}
                              onChange={(e, { value }) => {
                                this.setState({ groupStatus: value, statusOK: true });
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
                              value={this.state.groupCourse}
                              onChange={(e, { value }) => {
                                this.setState({ groupCourse: value });
                              }}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Input
                              id='groupDescr'
                              name='groupDescr'
                              control={TextArea}
                              autoHeight
                              placeholder='Description'
                              value={this.state.groupDescr}
                              onChange={(e) => this.setState({ groupDescr: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column>
                            <Form.Input
                              id='groupUrl'
                              name='groupUrl'
                              width={16}
                              placeholder='Project website (Paste the HTTP address here) '
                              value={this.state.groupUrl}
                              onChange={(e) => this.setState({ groupUrl: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Input
                              id='groupGit'
                              name='groupGit'
                              placeholder='Git repository (Paste the HTTP address here) '
                              value={this.state.groupGit}
                              width={16}
                              onChange={(e) => this.setState({ groupGit: e.target.value })}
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
              disabled={!(nameOK && statusOK)}
              positive
              icon='checkmark'
              labelPosition='right'
              content='Save'
              onClick={this.onSubmit}
            />
          </Modal.Actions>
        </Modal>
        <div>
          {this.props.admin ? (
            this.state.groups.length === 0 ? <EmptyGroupsIllustration title='No admin groups yet — click + Add Group to start a team' /> : <Card.Group itemsPerRow={3}>{this.state.groups.map((group) => (
                <Group
                  key={group.id}
                  index={group.id}
                  udId={this.props.udId}
                  userId={this.props.userId}
                  name={group.name}
                  status={group.status}
                  descr={group.descr}
                  course={group.course}
                  url={group.url}
                  git={group.git}
                  owner={group.owner || this.props.currName || 'Admin'}
                  currName={this.props.currName}
                  admin={this.props.admin}
                  rLock={group.rLock}
                  delete={this.deleteGroup}
                  update={this.editGroup}
                  lockRating={this.lockGroup}
                  buttons={this.props.buttons}
                  rButtons={this.props.rButtons}
                />
              ))}
            </Card.Group>
          ) : (
            this.state.mGroups.length === 0 ? <EmptyGroupsIllustration title='You have not joined any groups as a member yet' /> : <Card.Group itemsPerRow={3}>{this.state.mGroups.map((group) => (
                <Group
                  key={group.id}
                  index={group.id}
                  udId={this.props.udId}
                  userId={this.props.userId}
                  name={group.name}
                  status={group.status}
                  descr={group.descr}
                  course={group.course}
                  url={group.url}
                  git={group.git}
                  owner={group.owner || this.props.currName || 'Admin'}
                  currName={this.props.currName}
                  admin={group.admin}
                  rLock={group.rLock}
                  lockRating={this.lockGroup}
                  buttons={this.props.buttons}
                  rButtons={this.props.rButtons}
                />
              ))}
            </Card.Group>
          )}
        </div>
      </div>
    );
  }
}

export default GroupList;
